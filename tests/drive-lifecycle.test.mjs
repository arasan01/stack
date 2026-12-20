import { test } from "bun:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import drive from "../omp/rails/drive.js";
import { withCheckout } from "../omp/rails/isolation.js";

async function fixture(worker, body) {
  const root = mkdtempSync(join(tmpdir(), "drive-lifecycle-"));
  const cwd = join(root, "source"), other = join(root, "other"), alias = join(root, "alias");
  try {
    for (const path of [cwd, other]) execFileSync("git", ["init", "-q", path]);
    symlinkSync(cwd, alias);
    const hooks = {}, entries = [], notifications = [], tasks = [], messages = [];
    const ctx = { cwd, agent: { kind: "main" }, sessionManager: { getBranch: () => entries },
      ui: { notify: text => notifications.push(text) }, isIdle: () => true, setTimeout: fn => tasks.push(fn) };
    let command;
    const pi = {
      on(name, handler) { hooks[name] = handler; },
      registerCommand(_, spec) { command = arg => spec.handler(arg, ctx); },
      appendEntry(customType, data) { entries.push({ type: "custom", customType, data: structuredClone(data) }); },
      sendMessage(message) { messages.push(message.content); },
    };
    drive(pi, () => [], worker, (_, __, { choices }) => choices.map(labels => ({
      choice: ["feature", "edit", "inspect", "none"].find(key => Object.hasOwn(labels, key)),
    })));
    await command("guided");
    await hooks.input({ text: "add feature" }, ctx);
    const flush = () => tasks.shift()?.();
    await body({ ctx, cwd, other, alias, hooks, command, notifications, flush, entries });
    assert.deepEqual(messages, ["add feature"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("managed work stays on its original root and resumes through an alias, never an identical repo", async () => {
  const visits = [];
  await fixture((_, ctx) => {
    visits.push(ctx.cwd);
    throw new Error("interrupted");
  }, async ({ ctx, cwd, other, alias, hooks, command, notifications, flush }) => {
    ctx.cwd = other;
    await flush();
    assert.deepEqual(visits, [cwd]);
    await hooks.session_switch({}, ctx);
    await command("resume");
    await flush();
    assert.deepEqual(visits, [cwd]);
    assert.match(notifications.at(-1), /workspace/i);
    ctx.cwd = alias;
    await command("resume");
    await flush();
    assert.deepEqual(visits, [cwd, cwd]);
  });
});

test("stopping before the initial snapshot preserves the request across a session switch", async () => {
  const visits = [];
  await fixture((_, ctx, { prompt }) => {
    visits.push({ cwd: ctx.cwd, prompt });
    throw new Error("worker interrupted");
  }, async ({ ctx, cwd, hooks, command, notifications, flush }) => {
    await command("stop");
    await flush();
    assert.deepEqual(visits, []);
    assert.match(notifications.at(-1), /drive resume/);
    await hooks.session_switch({}, ctx);
    await command("resume");
    await flush();
    assert.equal(visits.length, 1);
    assert.equal(visits[0].cwd, cwd);
    assert.match(visits[0].prompt, /add feature/);
  });
});

test("a saved request without a workspace cannot be resumed", async () => {
  const visits = [];
  await fixture((_, ctx) => {
    visits.push(ctx.cwd);
    throw new Error("interrupted");
  }, async ({ ctx, cwd, entries, hooks, command, notifications, flush }) => {
    await flush();
    delete entries.at(-1).data.pending.cwd;
    await hooks.session_branch({}, ctx);
    await command("resume");
    await flush();
    assert.deepEqual(visits, [cwd]);
    assert.match(notifications.at(-1), /workspace/i);
  });
});

test("shutdown cancels a queued callback without awaiting a timer that may never fire", async () => {
  const calls = [];
  await fixture(() => calls.push("worker"), async ({ ctx, hooks, flush }) => {
    await hooks.session_shutdown({}, ctx);
    await flush();
    assert.deepEqual(calls, []);
  });
});

for (const switched of [false, true]) test(`shutdown drains started checkout cleanup (switched: ${switched})`, async () => {
  const entered = Promise.withResolvers();
  const release = Promise.withResolvers();
  const worker = (_, { cwd }, { signal }) => withCheckout({ cwd, signal }, async () => {
    entered.resolve(signal);
    await release.promise;
  });
  await fixture(worker, async ({ ctx, hooks, flush, cwd, notifications, entries }) => {
    const running = flush();
    const signal = await Promise.race([entered.promise, running.then(() => assert.fail(notifications.at(-1)))]);
    const count = entries.length;
    if (switched) hooks.session_switch({}, ctx);
    const checkouts = () => JSON.parse(execFileSync("ovnfs", ["ls", cwd, "--json"])).checkouts;
    const closing = Promise.resolve(hooks.session_shutdown({}, ctx)).then(checkouts);
    release.resolve();
    const [remaining] = await Promise.all([closing, running]);
    assert.equal(signal.aborted, true);
    assert.deepEqual(remaining, []);
    assert.equal(entries.length, count);
  });
});

test("a switched-out run reports failed cleanup without updating the new branch", async () => {
  const entered = Promise.withResolvers();
  const worker = async (_, { cwd }, { signal }) => withCheckout({ cwd, signal }, async path => {
    const { checkouts: [owned] } = JSON.parse(execFileSync("ovnfs", ["ls", cwd, "--json"]));
    assert.equal(path, owned.path);
    execFileSync("ovnfs", ["rm", owned.name, "--if-id", owned.id, "--json"]);
    entered.resolve(owned);
    await new Promise(resolve => signal.addEventListener("abort", resolve, { once: true }));
  });
  await fixture(worker, async ({ ctx, hooks, flush, notifications, entries }) => {
    const running = flush();
    const owned = await Promise.race([entered.promise, running.then(() => assert.fail(notifications.at(-1)))]);
    const count = entries.length;
    hooks.session_switch({}, ctx);
    await running;
    assert.ok(notifications.some(text => text.includes(owned.name) && text.includes(owned.id)));
    assert.equal(entries.length, count);
  });
});
