import { afterEach, test } from "bun:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { requirements } from "../omp/rails/contract.js";
import { collectChecks } from "../omp/rails/execution.js";
import { playbooks } from "../omp/rails/playbooks.js";
import { snapshot } from "../omp/rails/snapshot.js";

const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

async function execution(commands, ask, disposition = "edit") {
  const cwd = mkdtempSync(join(tmpdir(), "drive-execute-"));
  roots.push(cwd);
  execFileSync("git", ["init", "-q", cwd]);
  writeFileSync(join(cwd, "total"), "uncommitted");
  writeFileSync(join(cwd, ".gitignore"), "cache\n");
  writeFileSync(join(cwd, "cache"), "original");
  const tree = await snapshot(cwd, []);
  const report = disposition === "report";
  const policy = { commands: "run", images: "none", baseline: report ? "skip" : "baseline", editing: disposition };
  const run = {
    mode: "guided", brief: "Check the total", disposition, data: {}, before: tree, tree,
    goals: { outcomes: ["The total is correct"], constraints: [], reports: [] },
    policy, required: requirements(policy), book: playbooks[report ? "investigation" : "feature"],
    verification: { method: "Compare totals", commands },
    access: { commandWorkers: [], attempts: [] }, save() {},
  };
  const env = {
    cwd, signal: new AbortController().signal, folders: () => [], ask, progress() {},
    evaluate: ({ criteria }) => criteria.map(() => ({ choice: "valid" })),
  };
  return { run, env, collect: (role = "verify", previous, discarded) =>
    collectChecks(run, run.book.steps.find(step => step.role === role), env, previous, discarded) };
}

for (const [role, disposition, phase] of [
  ["baseline", "edit", "pre-change"], ["verify", "edit", "post-change"], ["verify", "report", "report"],
]) test(`only ${phase} requirements apply and actual failures survive worker claims`, async () => {
  const plan = ["pre-change", "post-change", "report"].map(phase => ({ phase, command: `check --${phase}` }));
  const { collect } = await execution(plan, async (worker, prompt, { commands, checkCommand, result }) => {
    assert.equal(worker, "execute");
    assert.deepEqual(commands, [`check --${phase}`]);
    await checkCommand(commands[0]);
    result({ command: commands[0], succeeded: false, output: "bad total" });
    return "All checks passed";
  }, disposition);
  const { checks } = await collect(role);
  assert.deepEqual(checks, [{ command: `check --${phase}`, succeeded: false, output: "bad total" }]);
});

test("a worker claim cannot complete a partially executed required sequence", async () => {
  const plan = ["check a", "check b"].map(command => ({ phase: "post-change", command }));
  const { collect, run } = await execution(plan, async (worker, prompt, { checkCommand, result }) => {
    await checkCommand("check a");
    result({ command: "check a", succeeded: false, output: "error" });
    return "check b succeeded too";
  });
  await assert.rejects(collect(), /Incomplete required/);
  assert.deepEqual(run.access.attempts[0].checks, [{ command: "check a", succeeded: false, output: "error" }]);
});

test("wrong-phase commands are blocked and a no-run policy grants no executor", async () => {
  const { run, collect } = await execution([{ phase: "pre-change", command: "check" }], async (_, prompt, { checkCommand }) => {
    assert.match((await checkCommand("check")).retry, /outside the requested post-change sequence/);
    return "No execution";
  });
  assert.match((await collect()).missing, /No foreground/);
  assert.deepEqual(run.access.attempts, []);
  run.policy.commands = "forbidden";
  assert.deepEqual(await collect("baseline"), { checks: [] });
  assert.deepEqual(run.access.commandWorkers, ["verify"]);
});

test("a pending command keeps helpers, earlier results and order while new checkout reads resolve it", async () => {
  const first = "check setup", second = "node probe.mjs";
  const plan = [first, second].map(command => ({ phase: "post-change", command }));
  const helper = { path: "probe.mjs", text: "import './total'" };
  const judgments = [], events = [];
  const { run, env, collect } = await execution(plan, async (_, prompt, options) => {
    const { cwd, checkCommand, result } = options;
    assert.equal(await checkCommand(first), undefined);
    result({ command: first, succeeded: true, output: "ready" });
    writeFileSync(join(cwd, helper.path), helper.text);
    options.collect(".gitignore", [{ type: "text", text: "cache\n" }]);
    const refusal = await checkCommand(second, [helper.path]);
    assert.ok(refusal.readOnly);
    assert.match(refusal.retry, /read/);
    options.collect("total", [{ type: "text", text: readFileSync(join(cwd, "total"), "utf8") }]);
    assert.equal(await checkCommand(second, [helper.path]), undefined);
    result({ command: second, succeeded: true, output: "42" });
    assert.match((await checkCommand(first)).retry, /Do not repeat/);
  });
  run.sources = [{ tool: "read", path: "total", text: "stale" }];
  env.progress = event => events.push(event);
  env.evaluate = ({ criteria, evidence }) => {
    if (criteria[0] !== second) return [{ choice: "valid" }];
    judgments.push(evidence);
    return [{ choice: evidence.sources.some(source => source.text === "uncommitted") ? "valid" : "indeterminate" }];
  };
  const { checks } = await collect();
  assert.deepEqual(checks.map(item => item.command), [first, second]);
  assert.deepEqual(checks[1].helpers, [helper]);
  assert.deepEqual(judgments.map(item => item.sources.map(source => source.path)), [[".gitignore"], [".gitignore", "total"]]);
  for (const judgment of judgments) {
    assert.deepEqual(judgment.helpers, [helper]);
    assert.deepEqual(judgment.priorCommands, [{ phase: "post-change", command: first, succeeded: true }]);
  }
  assert.ok(events.some(event => event.includes("recover")));
});

for (const action of ["abandon", "same read", "switch command", "unrelated read", "conflict", "unknown"]) {
  test(`unresolved commands cannot proceed on ${action}`, async () => {
    const command = "check total";
    const judged = [];
    const { env, run, collect } = await execution([], async (_, prompt, options) => {
      const read = path => options.collect(path, [{ type: "text", text: readFileSync(join(options.cwd, path), "utf8") }]);
      read(".gitignore");
      assert.ok((await options.checkCommand(command)).readOnly);
      if (action === "abandon") return;
      read(action === "same read" ? ".gitignore" : action === "unrelated read" ? "cache" : "total");
      await options.checkCommand(action === "switch command" ? "different probe" : command);
    });
    env.evaluate = ({ criteria, evidence }) => {
      if (evidence.kind !== "command") return [{ choice: "valid" }];
      judged.push(criteria[0]);
      return [{ choice: judged.length === 2 && ["conflict", "unknown"].includes(action) ? action : "indeterminate" }];
    };
    await assert.rejects(collect(), action === "conflict" ? /command rejected/ : action === "unknown" ? /Invalid/ : /Indeterminate/);
    assert.deepEqual(judged, ["abandon", "same read", "switch command"].includes(action) ? [command] : [command, command]);
    assert.deepEqual(run.access.attempts, []);
  });
}

test("an excess verdict after new evidence cannot be retried unchanged", async () => {
  const command = "check total";
  const verdicts = ["indeterminate", "excess", "valid"];
  const { env, collect } = await execution([], async (_, prompt, options) => {
    assert.ok((await options.checkCommand(command)).readOnly);
    options.collect("total", [{ type: "text", text: "uncommitted" }]);
    const refusal = await options.checkCommand(command);
    assert.match(refusal.retry, /beyond/);
    await options.checkCommand(command);
  });
  env.evaluate = ({ evidence }) => [{ choice: evidence.kind === "command" ? verdicts.shift() : "valid" }];
  await assert.rejects(collect(), /Unchanged evidence/);
  assert.deepEqual(verdicts, ["valid"]);
});

test("a recovered command cannot substitute different helpers during read-only correction", async () => {
  const { env, collect } = await execution([], async (_, prompt, options) => {
    const command = "node probe.mjs";
    const file = join(options.cwd, "probe.mjs");
    writeFileSync(file, "import './total'");
    assert.ok((await options.checkCommand(command, ["probe.mjs"])).readOnly);
    options.collect("total", [{ type: "text", text: "uncommitted" }]);
    writeFileSync(file, "import './other'");
    await options.checkCommand(command, ["probe.mjs"]);
  });
  env.evaluate = ({ evidence }) => [{ choice: evidence.kind === "command" && !evidence.sources.length ? "indeterminate" : "valid" }];
  await assert.rejects(collect(), /helpers changed/);
});

test("same-revision collection retains mandatory order without replaying recorded checks", async () => {
  const plan = ["check", "check"].map(command => ({ phase: "post-change", command }));
  const prior = [{ command: "probe", succeeded: true, output: "discovery" }];
  const { run, collect } = await execution(plan, async (_, prompt, { commands, checkCommand, result }) => {
    assert.deepEqual(commands, ["check", "check"]);
    assert.match((await checkCommand("probe")).retry, /already recorded/);
    assert.equal(await checkCommand("another probe"), undefined);
    result({ command: "another probe", succeeded: true, output: "ok" });
    assert.match((await checkCommand("another probe")).retry, /already recorded/);
    for (const command of commands) {
      assert.equal(await checkCommand(command), undefined);
      result({ command, succeeded: true, output: "ok" });
    }
  });
  const { checks } = await collect("verify", prior);
  assert.deepEqual(checks.map(item => item.command), ["another probe", "check", "check"]);
  run.policy.commands = "limited";
  assert.deepEqual(await collect("verify", checks), { checks: [] });
  await assert.rejects(collect("verify", checks.slice(0, 2)), /Incomplete required/);
});

test("interrupted checkout state remains unsafe until the recorded command and checkout are sealed together", async () => {
  const command = "check total";
  let saved;
  const { run, collect } = await execution([], async (_, prompt, options) => {
    assert.equal(await options.checkCommand(command), undefined);
    assert.match(saved.inFlight, /refusing to repeat/);
    options.result({ command, succeeded: true, output: "42" });
    assert.match(saved.inFlight, /refusing to repeat/);
    assert.equal(saved.attempts[0].checks[0].output, "42");
    throw new Error("interrupted");
  });
  run.save = () => { saved = structuredClone({ inFlight: run.inFlight, attempts: run.access.attempts }); };
  await assert.rejects(collect(), /interrupted/);
  assert.match(saved.inFlight, /refusing to repeat/);
});

test("a worker reply cannot seal an authorized command with no result", async () => {
  const { run, collect } = await execution([], async (_, prompt, { checkCommand }) => {
    assert.equal(await checkCommand("check total"), undefined);
    return "interrupted before result";
  });
  await assert.rejects(collect(), /refusing to repeat/);
  assert.match(run.inFlight, /refusing to repeat/);
  assert.deepEqual(run.access.attempts, []);
});

test("pending judgment and exhausted correction budget are durable before worker exit", async () => {
  let saved;
  const { run, env, collect } = await execution([], async (_, prompt, options) => {
    assert.ok((await options.checkCommand("check total")).readOnly);
    assert.match(saved, /Indeterminate/);
    options.commandLimit();
    throw new Error("stopped");
  });
  run.save = () => { saved = run.inFlight; };
  env.evaluate = ({ evidence }) => [{ choice: evidence.kind === "command" ? "indeterminate" : "valid" }];
  await assert.rejects(collect(), /stopped/);
  assert.match(saved, /limit reached/);
});

test("a nonzero observation cannot be repeated unchanged even after removal from active evidence", async () => {
  const command = "node probe.mjs";
  const { collect } = await execution([], async (_, prompt, options) => {
    const helper = "probe.mjs", path = join(options.cwd, helper);
    writeFileSync(path, "broken invocation");
    assert.match((await options.checkCommand(command, [helper])).retry, /already recorded/);
    writeFileSync(path, "exercise negative input");
    assert.equal(await options.checkCommand(command, [helper]), undefined);
    options.result({ command, succeeded: false, output: "RangeError" });
    assert.match((await options.checkCommand(command, [helper])).retry, /already recorded/);
    assert.match((await options.checkCommand("previous")).retry, /already recorded/);
  });
  const prior = [{ command: "previous", succeeded: false, output: "Error" }];
  const discarded = [{ command, helpers: [{ path: "probe.mjs", text: "broken invocation" }], succeeded: false, output: "invalid" }];
  const { checks } = await collect("verify", prior, discarded);
  assert.deepEqual(checks.map(item => item.output), ["RangeError"]);
});

test("dynamic checks can update an inherited ignored cache without modifying the original", async () => {
  const { env, collect } = await execution([], async (_, prompt, { cwd, checkCommand, result }) => {
    assert.notEqual(cwd, env.cwd);
    assert.equal(readFileSync(join(cwd, "total"), "utf8"), "uncommitted");
    await checkCommand("check total");
    writeFileSync(join(cwd, "cache"), "updated");
    result({ command: "check total", succeeded: true, output: "updated" });
    return "done";
  });
  assert.equal((await collect()).checks[0].output, "updated");
  assert.equal(readFileSync(join(env.cwd, "cache"), "utf8"), "original");
});
