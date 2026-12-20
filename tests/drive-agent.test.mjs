import { afterEach, test } from "bun:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runAgent } from "../omp/rails/agent.js";
import { collectChecks } from "../omp/rails/execution.js";
import { playbooks } from "../omp/rails/playbooks.js";
import { snapshot } from "../omp/rails/snapshot.js";
import { withCheckout } from "../omp/rails/isolation.js";

const roots = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function workspace() {
  const cwd = mkdtempSync(join(tmpdir(), "rails-"));
  roots.push(cwd);
  writeFileSync(join(cwd, "changed"), "fixed");
  writeFileSync(join(cwd, "unrelated"), "untouched");
  const sessionManager = { getSessionId: () => "test" };
  const notices = [];
  const sessions = [];
  const smol = { provider: "local", id: "small" };
  const ctx = {
    cwd, sessionManager, agent: { id: "main", depth: 0 }, model: { provider: "local", id: "large" },
    modelRegistry: { allowed: [smol] }, hasUI: true, ui: { notify: text => notices.push(text) },
  };
  const runtime = {
    resolveAllowedModels: async registry => registry.allowed,
    resolveModelRoleValue: (alias, models, { settings }) => {
      const [id, thinkingLevel] = settings.getModelRole(alias.slice(1)).split(":");
      return { model: models.find(model => model.id === id), thinkingLevel };
    },
  };
  const executions = [];
  const blocked = [];
  const disposed = [];
  const parent = {
    sessionManager, configuredThinkingLevel: () => "off",
    settings: { overlay: overrides => overrides, getModelRole: role => role === "smol" ? "small:low" : undefined },
    getEnabledToolNames: () => ["read", "grep", "glob", "edit", "write", "bash"],
    hasBuiltInTool: () => true, getPlanModeState: () => undefined,
  };
  const sdk = {
    AgentRegistry: class { static global() { return new Map([["main", { session: parent }]]); } },
    SessionManager: { inMemory: cwd => ({ ...sessionManager, cwd }) },
    async createAgentSession(options) {
      sessions.push(options);
      const { preloadedPreparedExtensions, parentTaskPrefix, taskDepth, model } = options;
      const hooks = {};
      for (const extension of preloadedPreparedExtensions) extension.factory({ on(name, fn) { hooks[name] = fn; } });
      const child = { cwd: options.cwd, agent: { kind: taskDepth && parentTaskPrefix ? "sub" : "main" } };
      const session = {
        model,
        start(ui) {
          child.ui = ui;
          hooks.session_start({}, child);
        },
        getToolByName: () => ({ approvalTargets: ({ input }) => [...input.matchAll(/^@@:open (.+)$/gm)].map(match => match[1]) }),
        async prompt(prompt) {
          let callNumber = 0;
          this.reply = await this.script(async (toolName, input, result) => {
            const toolCallId = `call-${++callNumber}`;
            const decision = await hooks.tool_call({ toolName, toolCallId, input }, child);
            if (decision?.block) {
              blocked.push(decision.reason);
              return true;
            }
            const call = { toolName, toolCallId, input: decision?.input ?? result?.earlierInput ?? input };
            if (toolName === "bash" && "timeout" in call.input && typeof call.input.timeout !== "number") {
              throw new Error("OMP rejected revised bash input: timeout must be a number when present");
            }
            if (result?.denied) {
              hooks.tool_approval_resolved({ toolName, approved: false });
              return true;
            }
            if (toolName === "bash") executions.push(call.input.command);
            if (result) await hooks.tool_result({ ...call, ...result });
            return false;
          }, prompt);
        },
        waitForRunEnd() {}, dispose() { disposed.push(this); },
        getLastAssistantMessage: () => ({ stopReason: "stop", provider: model.provider, model: model.id }),
        getLastAssistantText() { return typeof this.reply === "string" ? this.reply : "pass"; },
      };
      return { session, extensionsResult: { errors: [] } };
    },
  };
  function run(role, script, options = {}) {
    if (role === "execute" && !("cwd" in options)) {
      execFileSync("git", ["init", "-q"], { cwd });
      const signal = options.signal ?? new AbortController().signal;
      return withCheckout({ cwd, signal }, checkout => run(role, script, { ...options, cwd: checkout, signal }));
    }
    return runAgent({ pi: sdk }, ctx, {
      role, prompt: "test", signal: new AbortController().signal, files: ["changed"], restrictedFolders: [],
      commands: [], checkCommand: command => assert.match(command, /^bun test/),
      result: () => assert.fail("Unexpected command result"), ...options,
    }, { ...runtime, initializeExtensions(session, { uiContext }) {
      session.script = script;
      session.start(uiContext);
    } });
  }
  return { cwd, run, parent, ctx, executions, blocked, disposed, sessions, notices, smol, sdk };
}

test("Rails refuses alternate targets, redirected paths and any unsafe target in one edit", async () => {
  const { cwd, run } = workspace();
  symlinkSync(tmpdir(), join(cwd, "link"), "dir");
  await run("implement", async call => {
    for (const [tool, path] of [
      ["read", "../history"], ["read", "@/etc/passwd"], ["read", "link/log:1-4"],
      ["glob", "src;../*"], ["grep", "changed /etc/passwd"], ["glob", '[".","/tmp"]'],
      ["write", "link/new"], ["write", "~/.omp/settings"], ["read", "git://diff?path=../other"],
    ]) assert.equal(await call(tool, { path }), true, path);
    assert.equal(await call("edit", { input: "@@:open changed\n@@:find\nfixed\n@@:rep\na\n@@:open link/new\n@@:find\nb\n@@:rep\nc" }), true);
    assert.equal(await call("write", { path: "src/new" }), false);
    assert.equal(await call("glob", { path: "src/**/*.js" }), false);
    assert.equal(await call("grep", { pattern: "fixed" }), false);
  });
});

const source = { content: [{ type: "text", text: "fixed" }], details: { fileSize: 5 }, isError: false };

for (const role of ["investigate", "diagnose", "plan"]) test(`${role} requires a successful workspace read unless empty`, async () => {
  const { run } = workspace();
  await assert.rejects(run(role, async call => {
    await call("glob", { path: "*" }, source);
    await call("read", { path: "changed" }, { ...source, isError: true });
    await call("read", { path: "." }, { ...source, details: { isDirectory: true } });
    await call("read", { path: "changed" }, { ...source, details: { fileSize: 5, resolvedPath: "unrelated" } });
    await call("read", { path: "git://diff" }, source);
  }), /reading a workspace file/);
  assert.equal(await run(role, call => call("read", { path: "changed" }, source), { mode: "restricted" }), "pass");
  assert.equal(await run(role, () => {}, { empty: true }), "pass");
});

for (const mode of ["guided", "restricted"]) test(`${mode} completes a missing direct read in the same worker`, async () => {
  const { run, sessions, disposed, executions } = workspace();
  const prompts = [], observations = [];
  const directive = "Read changed before returning the complete plan.";
  const reply = await run("plan", async (call, prompt) => {
    prompts.push(prompt);
    if (prompts.length === 1) {
      await call("grep", { path: "changed", pattern: "fixed" }, source);
      return "unverified plan";
    }
    assert.equal(prompt, directive);
    assert.equal(await call("write", { path: "changed" }), true);
    assert.equal(await call("bash", { command: "bun test" }), true);
    assert.equal(await call("read", { path: "../private" }, source), true);
    await call("read", { path: "./changed:1" }, source);
    return "grounded plan";
  }, {
    mode, skill: "how", collect: (...args) => observations.push(args),
    onMissingRead(paths) {
      assert.deepEqual(paths, []);
      assert.equal(prompts.length, 1);
      return directive;
    },
  });
  assert.equal(reply, "grounded plan");
  assert.equal(sessions.length, 1);
  assert.equal(disposed.length, 1);
  assert.deepEqual(executions, []);
  assert.deepEqual(observations, [["changed", source.content]]);
});

test("review keeps successful reads and reports only paths still unread to the engine", async () => {
  const { run, disposed, parent } = workspace();
  const missing = [];
  await assert.rejects(run("review", async (call, prompt) => {
    if (prompt === "test") return call("read", { path: "changed" }, source);
    await call("read", { path: "unrelated" }, { ...source, isError: true });
    parent.getEnabledToolNames = () => ["grep"];
    assert.equal(await call("read", { path: "unrelated" }, source), true);
    return "read everything";
  }, {
    mode: "guided", files: ["changed", "unrelated"],
    async onMissingRead(paths) {
      missing.push(paths);
      if (missing.length > 1) throw new Error("inspection exhausted");
      return "Inspect unrelated";
    },
  }), /inspection exhausted/);
  assert.deepEqual(missing, [["unrelated"], ["unrelated"]]);
  assert.equal(disposed.length, 1);
});

test("free review never continues and an invalid managed directive cannot replay the assignment", async () => {
  const { run } = workspace();
  const prompts = [];
  const incomplete = (_, prompt) => { prompts.push(prompt); };
  await assert.rejects(run("review", incomplete, {
    mode: "free", onMissingRead: () => assert.fail("Unexpected recovery"),
  }), /did not inspect/);
  await assert.rejects(run("review", incomplete, {
    mode: "restricted", onMissingRead: () => " ",
  }), /Invalid read recovery instruction/);
  assert.deepEqual(prompts, ["test", "test"]);
});

test("cancellation during a continuation disposes the worker and ignores late reads", async () => {
  const { run, disposed } = workspace();
  const controller = new AbortController();
  const observations = [];
  await assert.rejects(run("investigate", async (call, prompt) => {
    if (prompt === "test") return;
    controller.abort(new Error("stopped"));
    await call("read", { path: "changed" }, source);
  }, {
    mode: "guided", signal: controller.signal, onMissingRead: () => "Read changed",
    collect: path => observations.push(path),
  }), /stopped/);
  assert.deepEqual(observations, []);
  assert.equal(disposed.length, 1);
});

test("a supplied-only report need not inspect unrelated workspace files", async () => {
  const { run } = workspace();
  const report = { mode: "restricted", files: undefined, optionalRead: true };
  for (const role of ["investigate", "plan", "verify"]) {
    assert.equal(await run(role, () => {}, report), "pass");
  }
  await assert.rejects(run("diagnose", () => {}, report), /reading a workspace file/);
  await assert.rejects(run("verify", () => {}, { optionalRead: true }), /did not inspect/);
});

for (const role of ["answer", "investigate"]) test(`${role} collects only successful source reads, including images`, async () => {
  const { run } = workspace();
  const image = [{ type: "image", mimeType: "image/png", data: "AA==" }];
  const sources = [];
  await run(role, async call => {
    await call("read", { path: "unrelated" }, { ...source, isError: true });
    await call("read", { path: "./changed:1" }, source);
    await call("read", { path: "unrelated" }, { content: image, isError: false });
    await call("read", { path: "git://diff" }, source);
  }, { mode: "restricted", collect: (path, content) => sources.push([path, content]) });
  assert.deepEqual(sources, [["changed", source.content], ["unrelated", image]]);
});

test("tool records include normalized targets but not search text, edits or inspection results", async () => {
  const { run } = workspace();
  const records = [];
  await run("investigate", async call => {
    await call("read", { path: "./changed:1" }, source);
    await call("read", { path: "unrelated" }, source);
    await call("grep", { path: "unrelated", pattern: "private search" }, { ...source, isError: true });
    await call("glob", { path: "*" }, source);
    assert.equal(await call("bash", { command: "bun test" }, source), true);
    assert.equal(await call("read", { path: "../history" }, source), true);
  }, { recordTool: (...args) => records.push(args) });
  await run("implement", async call => {
    await call("edit", { input: "@@:open changed\n@@:rep\nprivate\n@@:open unrelated" }, source);
    await call("write", { path: "./new", content: "private" }, source);
  }, { recordTool: (...args) => records.push(args) });
  assert.deepEqual(records, [
    ["read", true, ["changed"], "file"], ["read", true, ["unrelated"], "file"], ["grep", false, ["unrelated"]],
    ["glob", true, ["*"]], ["edit", true, ["changed", "unrelated"]], ["write", true, ["new"]],
  ]);
});

test("read activity distinguishes inspected files from directory, diff and unresolved results", async () => {
  const { run } = workspace();
  const records = [], files = [];
  await run("investigate", async call => {
    await call("read", { path: "." }, { ...source, details: { isDirectory: true } });
    await call("read", { path: "git://diff/staged" }, source);
    await call("read", { path: "changed" }, { ...source, details: { fileSize: 5, resolvedPath: "unrelated" } });
    await call("read", { path: "changed" }, { ...source, details: { fileSize: 5, suffixResolution: true } });
    await call("read", { path: "changed:999" }, { ...source, details: {} });
    await call("read", { path: "changed" }, { ...source, isError: true });
    await call("read", { path: "changed:1" }, source);
    await call("read", { path: "unrelated" }, { content: [{ type: "image", data: "AA==" }], isError: false });
  }, { recordTool: (...args) => records.push(args), collect: path => files.push(path) });
  assert.deepEqual(records, [
    ["read", true, ["."], "directory"], ["read", true, ["git://diff/staged"], "diff"],
    ["read", true, ["changed"], "other"], ["read", true, ["changed"], "other"],
    ["read", true, ["changed"], "other"], ["read", false, ["changed"]],
    ["read", true, ["changed"], "file"], ["read", true, ["unrelated"], "file"],
  ]);
  assert.deepEqual(files, ["changed", "unrelated"]);
});

test("answer and design review are read-only even if the parent permits edits and commands", async () => {
  const { run } = workspace();
  for (const role of ["answer", "design-review"]) await run(role, async call => {
    assert.equal(await call("read", { path: "changed" }, source), false);
    assert.equal(await call("write", { path: "changed" }), true);
    assert.equal(await call("bash", { command: "test -f changed" }), true);
  }, { mode: "restricted" });
});

for (const mode of ["guided", "restricted"]) test(`${mode} judges dynamic checks and reports actual outcomes without a Drive dialog`, async () => {
  const { run, ctx, executions, sessions, smol } = workspace();
  const commands = ["bun test a && bun test b", "bun test a && bun test b", "bun test c"];
  const judged = [], results = [], records = [];
  ctx.hasUI = false;
  await run("execute", async call => {
    assert.equal(await call("write", { path: "changed" }), true);
    for (const extra of [{ name: "svc" }, { async: true }]) {
      assert.equal(await call("bash", { command: commands[0], ...extra }), true);
    }
    await call("bash", { command: commands[0] }, { ...source, isError: true });
    for (const extra of [{ timeout: 0 }, { pty: true }]) {
      assert.equal(await call("bash", { command: commands[1], ...extra }), true);
    }
    await call("bash", { command: commands[1], timeout: 10 }, source);
    await call("bash", { command: commands[2] }, {
      content: [{ type: "text", text: "value=42\n" + "x".repeat(20000) + "timed out" }], details: { timedOut: true }, isError: true,
    });
  }, { mode, checkCommand: command => { judged.push(command); }, result: item => results.push(item), recordTool: (...args) => records.push(args) });
  assert.equal(sessions[0].model, smol);
  assert.equal(sessions[0].thinkingLevel, "low");
  assert.deepEqual(records, [["bash", false], ["bash", true], ["bash", false]]);
  assert.deepEqual(judged, commands);
  assert.deepEqual(executions, commands);
  assert.deepEqual(results.map(item => item.command), commands);
  assert.deepEqual(results.map(item => item.succeeded), [false, true, false]);
  assert.equal(results[0].output, "fixed");
  assert.ok(results[2].output.length <= 4000);
  assert.match(results[2].output, /^value=42.*truncated.*timed out$/s);
});

test("checkout tools can create and revise probes; judgment sees their paths, not unrelated source files", async () => {
  const { run, cwd, sessions, executions } = workspace();
  const judged = [], records = [];
  await run("execute", async call => {
    const [session] = sessions;
    assert.notEqual(session.cwd, cwd);
    assert.equal(session.sessionManager.cwd, session.cwd);
    writeFileSync(join(session.cwd, "checkout-only"), "probe");
    assert.equal(await call("read", { path: "checkout-only" }, source), false);
    assert.equal(await call("write", { path: "checkout-only" }, source), true);
    assert.equal(await call("write", { path: "../other" }, source), true);
    assert.equal(await call("write", { path: "probe.js" }, source), false);
    writeFileSync(join(session.cwd, "probe.js"), "probe");
    assert.equal(await call("edit", { input: "@@:open probe.js" }, source), false);
    assert.equal(await call("edit", { input: "@@:open probe.js\n@@:open changed" }, source), true);
    assert.equal(await call("bash", { command: "node probe.js" }, source), false);
    assert.equal(await call("bash", { command: "bun test" }, source), false);
  }, { commands: ["bun test"], checkCommand: (...args) => { judged.push(args); }, result: item => records.push(item.command) });
  assert.deepEqual(judged, [["node probe.js", ["probe.js"]], ["bun test", ["probe.js"]]]);
  assert.deepEqual(executions, ["node probe.js", "bun test"]);
  assert.deepEqual(records, executions);
});

test("a command-only assignment cannot add helper files", async () => {
  const { run } = workspace();
  await run("execute", async call => {
    assert.equal(await call("write", { path: "probe" }, source), true);
    assert.equal(await call("edit", { input: "@@:open probe" }, source), true);
    assert.equal(await call("bash", { command: "bun test" }, source), false);
  }, { limited: true, result: item => assert.equal(item.command, "bun test") });
});

test("quoted and escaped ampersands reach OMP unchanged, unlike background operators", async () => {
  const { run, executions } = workspace();
  const commands = ["bun test -t 'A & B'", 'bun test -t "A & B" 2>&1', "bun test A\\&B && bun test 'x'"];
  const judged = [];
  await run("execute", async call => {
    for (const command of commands) {
      assert.equal(await call("bash", { command }, source), false);
      assert.equal(await call("bash", { command: `${command} & wait` }, source), true);
    }
  }, { commands, limited: true, checkCommand: command => { judged.push(command); }, result: item => assert.equal(item.succeeded, true) });
  assert.deepEqual(judged, commands);
  assert.deepEqual(executions, commands);
});

test("even a required background command is blocked before judgment", async () => {
  const { run, executions } = workspace();
  const command = "bun test &";
  await run("execute", async call => {
    assert.equal(await call("bash", { command }, source), true);
  }, { commands: [command], checkCommand: () => assert.fail("Unexpected judgment") });
  assert.deepEqual(executions, []);
});

test("execution fails closed without an isolated cwd, judge or recorder", async () => {
  const { run, cwd, sessions } = workspace();
  for (const options of [{ checkCommand: undefined }, { result: undefined }]) {
    await assert.rejects(run("execute", () => {}, options), /requires command judgment/);
  }
  for (const path of [undefined, cwd, ".", join(cwd, "changed")]) {
    await assert.rejects(run("execute", () => {}, { cwd: path }), /isolated checkout/);
  }
  assert.deepEqual(sessions, []);
});

test("the child cannot start in the original directory even if the host misroutes it", async () => {
  const { run, cwd, sdk } = workspace();
  const create = sdk.createAgentSession;
  sdk.createAgentSession = options => create({ ...options, cwd });
  await assert.rejects(run("execute", () => assert.fail("Prompted in original workspace")), /bind Rails hooks/);
});

test("a second check cannot start while the first result is outstanding", async () => {
  const { run, executions } = workspace();
  await run("execute", async call => {
    assert.equal(await call("bash", { command: "bun test" }), false);
    assert.equal(await call("bash", { command: "bun test next" }, source), true);
  });
  assert.deepEqual(executions, ["bun test"]);
});

for (const denied of [false, true]) test(`a burst during command judgment does not consume corrections or bypass approval (denied: ${denied})`, async () => {
  const { run, executions } = workspace();
  const release = Promise.withResolvers();
  const judgments = [], results = [];
  const first = "bun test first", next = "bun test next";
  const work = run("execute", async call => {
    const pending = call("bash", { command: first }, denied ? { denied: true } : source);
    try {
      const burst = await Promise.all([first, next, next, first].map(command => call("bash", { command }, source)));
      assert.deepEqual(burst, [true, true, true, true]);
      assert.deepEqual(executions, []);
      assert.deepEqual(judgments, [first]);
    } finally {
      release.resolve();
    }
    await pending;
    if (denied) return;
    assert.equal(await call("bash", { command: "ls" }, source), true);
    assert.equal(await call("bash", { command: "pwd" }, source), true);
    assert.equal(await call("bash", { command: next }, source), false);
  }, {
    async checkCommand(command) {
      judgments.push(command);
      if (command === first) await release.promise;
      else if (command !== next) return { retry: "Propose the focused check" };
    },
    result: item => results.push(item.command),
  });
  if (denied) await assert.rejects(work, /approval denied/);
  else await work;
  assert.deepEqual(judgments, denied ? [first] : [first, "ls", "pwd", next]);
  assert.deepEqual(executions, denied ? [] : [first, next]);
  assert.deepEqual(results, executions);
});

test("a different command cannot supply the approved check's result", async () => {
  const { run } = workspace();
  await assert.rejects(run("execute", call => call("bash", { command: "bun test" }, {
    ...source, input: { command: "another check" },
  })), /result does not match/);
});

test("correctable refusals guide the same worker to the exact check without running extra commands", async () => {
  const { run, executions, blocked, sessions } = workspace();
  const checks = [];
  const exact = "bun test changed";
  const reason = `Use read for discovery. Run exactly: ${exact}`;
  await run("execute", async call => {
    assert.equal(await call("bash", { command: "ls" }, source), true);
    assert.equal(await call("bash", { command: `${exact}; echo $?` }, source), true);
    assert.equal(await call("bash", { command: exact }, source), false);
  }, {
    commands: [exact],
    checkCommand(command) { if (command !== exact) return { retry: reason }; },
    result: item => checks.push(item.command),
  });
  assert.deepEqual(blocked, [reason, reason]);
  assert.deepEqual(executions, [exact]);
  assert.deepEqual(checks, [exact]);
  assert.equal(sessions.length, 1);
});

test("a read-only command correction blocks helper changes and collects only successful source results", async () => {
  const { run, executions } = workspace();
  const reads = [];
  await run("execute", async call => {
    assert.equal(await call("bash", { command: "bun test" }, source), true);
    assert.equal(await call("write", { path: "probe.js" }, source), true);
    assert.equal(await call("edit", { input: "@@:open probe.js" }, source), true);
    await call("read", { path: "changed" }, { ...source, isError: true });
    await call("read", { path: "changed" }, { ...source, details: { fileSize: 5, resolvedPath: "unrelated" } });
    await call("read", { path: "./changed:1" }, source);
    assert.equal(await call("bash", { command: "bun test" }, source), false);
  }, {
    collect: (...args) => reads.push(args),
    checkCommand() {
      if (!reads.length) return { retry: "Read changed before proposing a check", readOnly: true };
      assert.deepEqual(reads, [["changed", source.content]]);
    },
    result: item => assert.equal(item.succeeded, true),
  });
  assert.deepEqual(executions, ["bun test"]);
});

for (const ending of ["resolved", "no progress", "ignored"]) test(`held command at worker stop: ${ending}`, async () => {
  const { cwd, run, executions, sessions } = workspace();
  execFileSync("git", ["init", "-q"], { cwd });
  const tree = await snapshot(cwd, []);
  const book = playbooks.feature;
  const prefix = "bun test prefix", held = "bun test total";
  const commands = [prefix, held].map(command => ({ command, phase: "post-change" }));
  const state = {
    mode: "guided", brief: "Check the totals", disposition: "edit", data: {}, tree, before: tree, book,
    policy: { commands: "run", editing: "edit" }, required: { execution: "Compare totals" },
    goals: { outcomes: ["The total is correct"], constraints: [] }, verification: { method: "Compare totals", commands },
    access: { commandWorkers: [], attempts: [] }, save() {},
  };
  const judged = [], prompts = [];
  const env = {
    cwd, folders: () => [], signal: new AbortController().signal, progress() {},
    evaluate: ({ evidence, criteria }) => {
      if (evidence.kind === "command") judged.push(criteria[0]);
      return [{ choice: criteria[0] === held && !evidence.sources.length ? "indeterminate" : "valid" }];
    },
    ask: (role, prompt, options) => run(role, async (call, instruction) => {
      prompts.push(instruction);
      if (prompts.length === 1) {
        assert.equal(await call("bash", { command: prefix }, source), false);
        assert.equal(await call("bash", { command: held }, source), true);
        if (ending !== "no progress") await call("read", { path: "changed" }, source);
        return "I stopped after inspection.";
      }
      assert.equal(prompts.length, 2);
      assert.match(instruction, /bun test total/);
      assert.doesNotMatch(instruction, /bun test prefix/);
      assert.equal(await call("write", { path: "helper" }, source), true);
      if (ending === "resolved") assert.equal(await call("bash", { command: held }, source), false);
      else await call("read", { path: "unrelated" }, source);
      return "done";
    }, { ...options, mode: state.mode, prompt }),
  };
  const collected = collectChecks(state, book.steps.find(step => step.role === "verify"), env);
  if (ending === "resolved") {
    assert.deepEqual((await collected).checks.map(item => item.command), [prefix, held]);
    assert.equal(state.inFlight, undefined);
  } else {
    await assert.rejects(collected, /Indeterminate/);
    assert.match(state.inFlight, /Indeterminate/);
  }
  assert.equal(sessions.length, 1);
  assert.equal(prompts.length, ending === "no progress" ? 1 : 2);
  assert.deepEqual(judged, ending === "resolved" ? [prefix, held, held] : [prefix, held]);
  assert.deepEqual(executions, ending === "resolved" ? [prefix, held] : [prefix]);
});

test("invalid foreground options consume pending corrections without restoring helper access", async () => {
  const { run, executions } = workspace();
  let limited = false;
  await assert.rejects(run("execute", async call => {
    await call("bash", { command: "bun test" }, source);
    await call("bash", { command: "bun test", timeout: 0 }, source);
    assert.equal(await call("write", { path: "new" }, source), true);
    await call("bash", { command: "bun test", pty: true }, source);
  }, {
    checkCommand: () => ({ retry: "Read the test first", readOnly: true }),
    commandLimit: () => { limited = true; },
  }), /correction limit.*foreground/);
  assert.equal(limited, true);
  assert.deepEqual(executions, []);
});

test("new reads do not reset the command correction limit", async () => {
  const { run, executions } = workspace();
  const reads = [];
  await assert.rejects(run("execute", async call => {
    for (const path of ["changed", "unrelated"]) {
      await call("bash", { command: "bun test" }, source);
      await call("read", { path }, source);
    }
    await call("bash", { command: "bun test" }, source);
  }, {
    checkCommand: () => ({ retry: "Need more evidence", readOnly: true }),
    collect: path => reads.push(path),
  }), /correction limit/);
  assert.deepEqual(reads, ["changed", "unrelated"]);
  assert.deepEqual(executions, []);
});

test("repeated incorrect proposals and malformed judgments stop without execution", async () => {
  const { run, executions } = workspace();
  await assert.rejects(run("execute", async call => {
    for (const command of ["ls", "pwd", "ls -a"]) await call("bash", { command }, source);
  }, { checkCommand: () => ({ retry: "Run exactly: bun test" }) }), /correction limit.*bun test/);
  await assert.rejects(run("execute", call => call("bash", { command: "bun test" }, source),
    { checkCommand: () => ({ retry: "" }) }), /Invalid command judgment/);
  assert.deepEqual(executions, []);
});

test("a rejected command never executes", async () => {
  const { run, executions } = workspace();
  await assert.rejects(run("execute", call => call("bash", { command: "bun test unrelated" }, source), {
    commands: ["bun test unrelated"],
    checkCommand(command) {
      assert.equal(command, "bun test unrelated");
      throw new Error("Rejected by judge");
    },
  }), /Rejected by judge/);
  assert.deepEqual(executions, []);
});

test("native refusal stops the child and cannot be retried in the same run", async () => {
  const { run, executions, disposed } = workspace();
  await assert.rejects(run("execute", async call => {
    await call("bash", { command: "bun test" }, { denied: true });
    await call("bash", { command: "bun test other" }, source);
    throw new Error("Continued after refusal");
  }), /approval denied/);
  assert.deepEqual(executions, []);
  assert.equal(disposed.length, 1);
});

test("execution respects parent policy and aborts during judgment", async () => {
  const { run, parent, executions } = workspace();
  const controller = new AbortController();
  await assert.rejects(run("execute", call => call("bash", { command: "bun test" }, source),
    { signal: controller.signal, checkCommand: () => controller.abort(new Error("stopped")) }), /stopped/);
  assert.deepEqual(executions, []);
  parent.getPlanModeState = () => ({ enabled: true });
  await assert.rejects(run("execute", () => {}), /does not allow bash/);
  parent.getPlanModeState = () => undefined;
  parent.hasBuiltInTool = name => name !== "bash";
  await assert.rejects(run("execute", () => {}), /does not allow bash/);
});

for (const reason of ["plan mode", "disabled bash", "missing built-in"]) test(`${reason} skips optional probes and preserves read-only render collection`, async () => {
  const { run, parent, sessions, smol, executions } = workspace();
  if (reason === "plan mode") parent.getPlanModeState = () => ({ enabled: true });
  if (reason === "disabled bash") parent.getEnabledToolNames = () => ["read", "grep", "edit", "write"];
  if (reason === "missing built-in") parent.hasBuiltInTool = name => name !== "bash";
  await assert.rejects(run("execute", () => {}), /does not allow bash/);
  assert.equal(await run("execute", () => assert.fail("Unexpected worker"), { optional: true }), undefined);
  assert.deepEqual(sessions, []);
  await run("execute", async call => {
    assert.equal(await call("read", { path: "changed" }, source), false);
    assert.equal(await call("write", { path: "new" }, source), true);
    assert.equal(await call("edit", { input: "@@:open new" }, source), true);
    assert.equal(await call("bash", { command: "bun test" }, source), true);
  }, { optional: true, visual: true });
  assert.equal(sessions[0].model, smol);
  assert.deepEqual(executions, []);
});

test("aborting waits for child disposal before releasing the checkout", async () => {
  const { run, sdk, cwd } = workspace();
  execFileSync("git", ["init", "-q"], { cwd });
  const controller = new AbortController();
  const create = sdk.createAgentSession;
  let disposed = false;
  sdk.createAgentSession = async options => {
    const child = await create(options);
    child.session.dispose = async () => {
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(existsSync(join(options.cwd, "changed")), true);
      disposed = true;
    };
    return child;
  };
  await withCheckout({ cwd, signal: new AbortController().signal }, async checkout => {
    await assert.rejects(run("execute", () => controller.abort(new Error("stopped")), {
      cwd: checkout, signal: controller.signal,
    }), /stopped/);
    assert.equal(disposed, true);
  });
});

test("revoking bash during judgment takes effect before execution", async () => {
  const { run, parent, executions } = workspace();
  await assert.rejects(run("execute", call => call("bash", { command: "bun test" }, source), {
    checkCommand() { parent.getEnabledToolNames = () => ["read"]; },
  }), /no longer authorized/);
  assert.deepEqual(executions, []);
});

test("OMP background jobs and services never supply foreground evidence", async () => {
  const { run } = workspace();
  const checks = [];
  for (const details of [{ async: { state: "running" } }, { backgroundJobs: [{ id: "job" }] }, { service: "svc" }]) {
    await assert.rejects(run("execute", call => call("bash", { command: "bun test" }, {
      ...source, details,
    }), { result: item => checks.push(item) }), /foreground/);
  }
  assert.deepEqual(checks, []);
});

for (const mode of ["guided", "restricted"]) {
  test(`${mode} collects read-only observations with @smol and keeps review independent`, async () => {
    const { run, parent, ctx, sessions, notices, smol } = workspace();
    const inspect = call => call("read", { path: "changed" }, source);
    await run("investigate", inspect, { mode });
    await run("implement", () => {}, { mode });
    const collected = [];
    await run("verify", async call => {
      for (const tool of ["write", "edit", "bash", "task"]) assert.equal(await call(tool, { path: "changed" }), true);
      assert.equal(await call("read", { path: "../private" }), true);
      assert.equal(await inspect(call), false);
      parent.getEnabledToolNames = () => ["read"];
      assert.equal(await call("grep", { pattern: "fixed" }), true);
    }, { mode, collect: (...args) => collected.push(args) });
    await run("review", inspect, { mode });
    assert.deepEqual(collected, [["changed", source.content]]);
    assert.deepEqual(sessions.map(s => s.model), [ctx.model, ctx.model, smol, ctx.model]);
    assert.deepEqual(sessions.map(s => s.thinkingLevel), ["off", "off", "low", "off"]);
    assert.equal(sessions[2].settings["retry.modelFallback"], false);
    assert.equal(sessions[2].settings["contextPromotion.enabled"], false);
    assert.match(notices[0], /@smol.*local\/small/);
  });

  test(`${mode} requires configured and allowed @smol before investigation, edits and verification`, async () => {
    const { run, parent, ctx, sessions } = workspace();
    for (const selector of [undefined, "absent", "small:low"]) {
      parent.settings.getModelRole = () => selector;
      if (selector === "small:low") ctx.modelRegistry.allowed = [ctx.model];
      for (const role of ["investigate", "implement", "verify", "execute"]) {
        await assert.rejects(run(role, () => {}, { mode }), /@smol/);
      }
    }
    assert.deepEqual(sessions, []);
    await run("review", call => call("read", { path: "changed" }, source), { mode: "free" });
    assert.equal(sessions[0].model, ctx.model);
  });
}

test("collector respects native thinking choices and cannot bypass disabled read", async () => {
  const { run, parent, sessions } = workspace();
  parent.configuredThinkingLevel = () => "high";
  for (const selector of ["small:inherit", "small:auto", "small:off", "small"]) {
    parent.settings.getModelRole = () => selector;
    await run("verify", call => call("read", { path: "changed" }, source), { mode: "guided" });
  }
  assert.deepEqual(sessions.map(s => s.thinkingLevel), ["high", "auto", "off", "high"]);
  parent.hasBuiltInTool = name => name !== "read";
  await assert.rejects(run("verify", () => {}, { mode: "guided" }), /built-in read/);
});

test("verification refuses a child silently switched to the active model", async () => {
  const { run, ctx, sdk, disposed } = workspace();
  const create = sdk.createAgentSession;
  sdk.createAgentSession = options => create({ ...options, model: ctx.model });
  await assert.rejects(run("verify", () => assert.fail("Wrong model received the prompt"), { mode: "guided" }), /@smol/);
  assert.equal(disposed.length, 1);
});

test("a temporary collector switch during a read cannot supply evidence", async () => {
  const { run, ctx, smol } = workspace();
  const evidence = [];
  await assert.rejects(run("verify", async function (call) {
    this.model = ctx.model;
    await call("read", { path: "changed" }, source);
    this.model = smol;
  }, { mode: "guided", collect: path => evidence.push(path) }), /@smol/);
  assert.deepEqual(evidence, []);
});

test("only a successful direct workspace read can record a source, and failed capture stops collection", async () => {
  const { run } = workspace();
  const sources = [], evidence = [];
  await assert.rejects(run("answer", async call => {
    await call("read", { path: "unrelated" }, { ...source, isError: true });
    await call("read", { path: "." }, { ...source, details: { isDirectory: true } });
    await call("read", { path: "git://diff" }, source);
    await call("read", { path: "./changed:1" }, source);
  }, {
    async recordSource(path) { sources.push(path); throw new Error("source changed"); },
    collect: path => evidence.push(path),
  }), /source changed/);
  assert.deepEqual(sources, ["changed"]);
  assert.deepEqual(evidence, []);
});

test("a previous extension cannot redirect the checked workspace read", async () => {
  const { run } = workspace();
  const paths = [];
  await run("verify", call => call("read", { path: "changed" }, {
    ...source, earlierInput: { path: "../private" },
  }), { collect: name => paths.push(name) });
  assert.deepEqual(paths, ["changed"]);
});

test("only a confirmed deletion header becomes evidence, never old contents or unrelated changes", async () => {
  const { run } = workspace();
  const header = "diff --git a/gone b/gone\ndeleted file mode 100644";
  const text = [
    header, "--- a/gone", "+++ /dev/null", "@@ -1 +0,0 @@", "-obsolete contents",
    "diff --git a/unlisted b/unlisted", "deleted file mode 100644",
    "diff --git a/changed b/changed", "deleted file mode 100644",
    "diff --git a/inconsistent b/other", "deleted file mode 100644",
  ].join("\n");
  const evidence = [], unread = [];
  await run("verify", call => call("read", { path: "git://diff" }, {
    content: [{ type: "text", text }], isError: false,
  }), {
    mode: "restricted", files: ["gone", "changed", "inconsistent"],
    onMissingRead: () => assert.fail("Confirmed deletion is already evidence"),
    collect: (...args) => evidence.push(args), missingFiles: files => unread.push(...files),
  });
  assert.deepEqual(evidence, [["gone", [{ type: "text", text: header }]]]);
  assert.deepEqual(unread, ["changed", "inconsistent"]);
});

test("a staged Git rename accounts for the absent old path but not the destination contents", async () => {
  const { cwd, run } = workspace();
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
  git("init", "-q");
  git("add", "changed");
  git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "-c", "commit.gpgSign=false", "commit", "-qm", "base");
  renameSync(join(cwd, "changed"), join(cwd, "renamed"));
  git("add", "-A", "changed", "renamed");
  const text = git("diff", "--cached", "--find-renames", "--no-color", "--src-prefix=a/", "--dst-prefix=b/");
  const inspect = call => call("read", { path: "git://diff/staged" }, { content: [{ type: "text", text }], isError: false });
  const files = ["changed", "renamed"], unread = [], evidence = [];
  await run("verify", inspect, {
    files, collect: (...args) => evidence.push(args), missingFiles: paths => unread.push(...paths),
  });
  assert.deepEqual(unread, ["renamed"]);
  assert.equal(evidence[0][0], "changed");
  assert.match(evidence[0][1][0].text, /rename from changed\nrename to renamed$/);
  await run("review", async call => {
    await call("read", { path: "renamed" }, source);
    await inspect(call);
  }, { files, mode: "free" });
});

test("a rename header must agree with both paths and cannot replace a read of an existing source", async () => {
  const { run } = workspace();
  const text = [
    "diff --git a/changed b/unrelated", "similarity index 100%", "rename from changed", "rename to unrelated",
    "diff --git a/gone b/changed", "similarity index 100%", "rename from gone", "rename to unrelated",
    "diff --git a/old b/changed", "similarity index 100%", "rename from other", "rename to changed",
    "1|diff --git a/moved b/changed", "2|similarity index 95%", "3|rename from moved", "4|rename to changed",
    "5|@@ -1 +1 @@", "6|-obsolete contents",
  ].join("\n");
  const unread = [], evidence = [];
  await run("verify", call => call("read", { path: "git://diff" }, { content: [{ type: "text", text }], isError: false }), {
    files: ["changed", "gone", "old", "moved"],
    collect: (...args) => evidence.push(args), missingFiles: paths => unread.push(...paths),
  });
  assert.deepEqual(unread, ["changed", "gone", "old"]);
  assert.deepEqual(evidence.map(([path]) => path), ["moved"]);
  assert.doesNotMatch(evidence[0][1][0].text, /obsolete contents/);
});

for (const role of ["review", "verify"]) test(`${role} stops before retrying an uninspectable symlink`, async () => {
  const { run, cwd, sessions } = workspace();
  symlinkSync("changed", join(cwd, "link"));
  symlinkSync(tmpdir(), join(cwd, "outside"), "dir");
  for (const path of ["link", "outside/gone"]) {
    await assert.rejects(run(role, () => assert.fail("Unsafe inspection"), {
      mode: "guided", files: [path], missingFiles: () => assert.fail("Unexpected retry"),
      onMissingRead: () => assert.fail("Unexpected continuation"),
    }), /cannot inspect.*symlink/i);
  }
  assert.deepEqual(sessions, []);
});

test("only collection can return unread paths for targeted recovery", async () => {
  const { run } = workspace();
  const missing = [];
  const options = {
    mode: "guided", files: ["changed", "unrelated"], missingFiles: files => missing.push(files),
    onMissingRead: () => assert.fail("Verification must return unread paths for judgment"),
  };
  const partial = call => call("read", { path: "changed" }, source);
  await run("verify", partial, options);
  await run("verify", () => {}, options);
  await assert.rejects(run("review", partial, { ...options, onMissingRead: undefined }), /did not inspect/);
  assert.deepEqual(missing, [["unrelated"], ["changed", "unrelated"]]);
});

for (const role of ["verify", "review"]) test(`${role} must inspect the change in its own session`, async () => {
  const { run } = workspace();
  const result = { content: [{ type: "text", text: "fixed" }], details: { fileSize: 5 }, isError: false };
  assert.equal(await run(role, call => call("read", { path: "changed:1-2" }, result)), "pass");
  await assert.rejects(run(role, () => {}), /inspect/);
  const patch = "diff --git a/changed b/changed\n--- a/changed\n+++ b/changed\n@@ -1 +1 @@\n-broken\n+fixed";
  await assert.rejects(run(role, call => call("read", { path: "git://diff/staged" }, {
    content: [{ type: "text", text: patch }], isError: false,
  })), /inspect/);
  await assert.rejects(run(role, async call => {
    await call("read", { path: "unrelated" }, result);
    await call("read", { path: "changed" }, { ...result, isError: true });
    await call("read", { path: "changed:999" }, { ...result, details: { resolvedPath: "changed" },
      content: [{ type: "text", text: "Line 999 is beyond end of file" }] });
    await call("read", { path: "git://diff?path=changed" }, { content: [{ type: "text", text: "No changes." }], isError: false });
  }), /inspect/);
});
