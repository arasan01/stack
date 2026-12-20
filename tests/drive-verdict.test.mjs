import { test } from "bun:test";
import assert from "node:assert/strict";
import { decide } from "../omp/rails/route.js";
import { assessPlan, plan } from "../omp/rails/workflow.js";

const checks = [{ command: "smoke", output: "OK" }, { command: "test", output: "5 passed" }];
const report = { brief: "Report smoke and test results", criteria: ["both results"], lane: "answer" };

test("a single compound report can be grounded in the complete run without citing the draft", async () => {
  const proof = { answer: "Smoke OK, 5 passed", checks };
  const result = await decide(report, proof, undefined, ({ criteria, choices }) => {
    assert.deepEqual(criteria, report.criteria);
    assert.ok(!choices[0].met && !choices[0].met_answer);
    return [{ choice: "met_checks" }];
  });
  assert.equal(result.judgments[0].choice, "met");
  assert.match(result.judgments[0].evidence, /evidence\.checks\b/);
});

test("reporting can bind prior failures and the final run to one cross-attempt observation", async () => {
  const attempts = [false, true].map(succeeded => ({ phase: "report", checks: [{ command: "test", succeeded }] }));
  const proof = { controls: { attempts, tools: {} }, checks: attempts[1].checks };
  const result = await decide(report, proof, undefined, () => [{ choice: "met_combined" }]);
  assert.match(result.judgments[0].evidence, /evidence\.controls\.attempts/);
  assert.match(result.judgments[0].evidence, /evidence\.checks/);
});

test("conditional no-change can cite the empty workspace and premise without granting that link to report acceptance", async () => {
  const work = { ...report, criteria: ["why no change", "answer supported"], reportStart: 0 };
  const proof = { controls: { tools: {}, editWorkers: [] }, workspace: [], skippedPhase: "post-change", baseline: checks };
  const result = await decide(work, proof, undefined, ({ choices }) => {
    assert.ok(choices[0].met_changes);
    assert.ok(!choices[1].met_changes);
    return [{ choice: "met_combined" }, { choice: "met_baseline" }];
  });
  assert.match(result.judgments[0].evidence, /evidence\.workspace/);
  assert.match(result.judgments[0].evidence, /evidence\.baseline/);
});

test("only successful file reads support claims to have inspected contents", async () => {
  const tools = { verify: { succeeded: ["read"], failed: [] } };
  for (const readKind of ["directory", "diff", "other", "file"]) {
    const actions = [{ role: "verify", tool: "read", succeeded: true, readKind, paths: ["x"] }];
    const decideRead = () => decide(report, { controls: { tools, actions } }, undefined, () => [{ choice: "met_verify_read" }]);
    if (readKind === "file") assert.match((await decideRead()).judgments[0].evidence, /controls\.actions/);
    else await assert.rejects(decideRead(), /Invalid goal/);
  }
});

test("missing draft content, unsupported facts and contradictions are different from unusable verdicts", async () => {
  const decideWith = response => decide(report, { answer: "Done", checks }, undefined, () => response);
  for (const choice of ["missing", "unsupported", "violated"]) {
    const result = await decideWith([{ choice }]);
    assert.deepEqual(result.unmet, [{ lane: "answer", criterion: "both results", choice }]);
  }
  for (const response of [undefined, {}, [], [{ choice: "met" }, { choice: "checks_0" }], [{ choice: ["met_checks_0"] }],
    [{ choice: "__proto__" }], [{ choice: "met" }], [{ choice: "met_checks_2" }], [{ choice: "indeterminate" }]]) {
    await assert.rejects(decideWith(response), error => error.terminal && /Invalid|Incomplete|Indeterminate/.test(error.message));
  }
});

test("later work is checked against each fixed restriction without reopening settled history", async () => {
  const first = { role: "verify", tool: "read", paths: ["a"], succeeded: true };
  const previousControls = { actions: [first], attempts: [] };
  const added = { ...first, role: "review" };
  const controls = { actions: [first, added, added], attempts: [] };
  const proof = { previousControls, controls, checks, baseline: [], workspace: [] };
  const criteria = ["Inspect each file at most twice across all roles", "No edits"];
  const result = await decide({ brief: criteria.join(". "), criteria, lane: "constraint" }, proof, undefined, req => {
    assert.deepEqual(req.evidence.additionalActions, [added, added]);
    assert.match(req.choices[1].met_activity, /priorActivity/);
    assert.match(req.choices[1].met_activity, /additionalActions/);
    assert.match(req.choices[1].met_activity, /additionalAttempts/);
    assert.deepEqual(req.evidence.priorActivity.controls.actions, [first]);
    assert.deepEqual(req.evidence.additionalAttempts, []);
    assert.equal(req.evidence.controls, undefined);
    assert.equal(req.evidence.checks, undefined);
    assert.ok(!req.choices[0].missing);
    return [{ choice: "violated" }, { choice: "met_activity" }];
  });
  assert.deepEqual(result.unmet, [{ lane: "constraint", criterion: criteria[0], choice: "violated" }]);
  assert.match(result.judgments[1].evidence, /proof\.controls\.actions and proof\.controls\.attempts/);
  assert.doesNotMatch(result.judgments[1].evidence, /evidence\.controls\./);
});

test("supplemental checks count once and cannot be attributed to previously approved work", async () => {
  const work = { brief: "Only one run", criteria: ["Only one run"], lane: "constraint" };
  const phase = "post-change";
  const check = { command: "test", output: "private", succeeded: true };
  const attempt = { phase, checks: [check] };
  const previousControls = { actions: [], attempts: [attempt] };
  const controls = { actions: [], attempts: [attempt, attempt] };
  const proof = { previousControls, controls, phase, checks: [check, check], baseline: [], workspace: [] };
  const result = await decide(work, proof, undefined, ({ evidence }) => {
    const reduced = { phase, checks: [{ command: "test", succeeded: true }] };
    assert.deepEqual(evidence.priorActivity.controls.attempts, [reduced]);
    assert.deepEqual(evidence.additionalAttempts, [reduced]);
    assert.equal(evidence.priorActivity.checks, undefined);
    assert.doesNotMatch(JSON.stringify(evidence), /private/);
    return [{ choice: "violated" }];
  });
  assert.equal(result.unmet[0].choice, "violated");
});

const commands = checks.map(({ command }) => ({ phase: "post-change", command }));
const brief = "Fix totals. Run smoke then test once each. Only edit totals unless a fixture needs updating. No network.";
const goals = { outcomes: ["Fix totals"], constraints: ["Run smoke then test once each", "Only edit totals unless a fixture needs updating", "No network"], reports: [] };
const run = { brief, book: { acceptance: {} }, required: { execution: "record results" }, policy: { editing: "edit", commands: "limited" }, data: {}, sources: [],
  save() { this.checkpoint = JSON.parse(JSON.stringify(this.planningState)); } };
const candidate = { proposal: "Fix addition", goals, verification: { method: "check sums", commands } };
const approved = ({ choices }) => choices.map(labels => ({ choice: labels.none ? "none" : "valid" }));

test("plan review rejects merged restrictions, missing qualifications, missing limits and altered command sequences", async () => {
  const alone = goals.constraints[1];
  for (const [constraints, sequence, rejection] of [
    [[goals.constraints[0], `${alone}. No network`], commands, "compound"],
    [[goals.constraints[0], "Only edit totals", "No network"], commands, "conflict"],
    [[alone, "No network"], commands, "incomplete"],
    [goals.constraints, commands.toReversed(), "conflict"],
    [goals.constraints, [...commands, commands[1]], "conflict"],
  ]) {
    const input = { ...candidate, goals: { ...goals, constraints }, verification: { ...candidate.verification, commands: sequence } };
    const result = await assessPlan(run, { progress() {}, evaluate(req) {
      assert.equal(req.brief, brief);
      const verdicts = approved(req);
      const index = req.choices.findIndex((labels, i) => sequence !== commands ? req.criteria[i].includes("order and number")
        : rejection === "incomplete" ? labels.incomplete : labels.compound && req.criteria[i].includes(constraints[1]));
      if (index !== -1) verdicts[index] = { choice: rejection };
      return verdicts;
    } }, input);
    assert.match(result.rejected, new RegExp(rejection));
  }
});

test("the judge must confirm full literal arguments in prose independently of the verification method", async () => {
  const result = await assessPlan({ ...run, brief: "Run smoke --all and test" }, {
    progress() {}, evaluate(req) {
      const verdicts = approved(req);
      const index = req.criteria.findIndex(item => item.includes("including all arguments? smoke"));
      assert.match(req.choices[index].valid, /complete command/);
      verdicts[index] = { choice: "conflict" };
      return verdicts;
    },
  }, { ...candidate, goals: { ...goals, constraints: [] } });
  assert.match(result.rejected, /smoke.*conflict/);
});

test("a skipped baseline cannot silently make an unconditional report conditional", async () => {
  const when = { event: "not-executed", phase: "pre-change", command: "test" };
  const reports = [{ requirement: "explain what changed", when }];
  const proposal = { ...candidate, goals: { ...goals, reports } };
  const result = await assessPlan({ ...run, brief: `${brief} Explain what changed.` }, {
    progress() {}, evaluate(req) {
      const verdicts = approved(req);
      const index = req.criteria.findIndex(item => item.includes("explain what changed"));
      assert.match(req.criteria[index], /Execution is unavailable/);
      verdicts[index] = { choice: "conflict" };
      return verdicts;
    },
  }, proposal);
  assert.match(result.rejected, /explain what changed.*conflict/);
});

test("a fresh planner receives its rejected proposal and the specific correction without freezing other goals", async () => {
  const step = { role: "plan", inputs: [], pass: "plan" };
  const request = { ...run, brief: `${brief} Report any test failure.` };
  const when = { phase: "post-change", command: "test", event: "failed" };
  const reports = [{ requirement: "Describe the test failure", when }, { requirement: "Describe local caches", when: null }];
  const original = { ...goals, proposal: "Use exact arithmetic", verification: candidate.verification, reports };
  let attempts = 0;
  const result = await plan(request, step, {
    ask(role, prompt) {
      assert.equal(role, "plan");
      if (!attempts++) return JSON.stringify(original);
      const candidateLine = prompt.split("\n").find(line => line.includes(original.proposal));
      assert.deepEqual(JSON.parse(candidateLine.slice(candidateLine.indexOf("{"))), original);
      assert.match(prompt, /user did not request this reporting obligation/i);
      assert.doesNotMatch(prompt, /private reviewer notes/);
      return JSON.stringify({ ...original, reports: reports.slice(0, 1) });
    },
    progress() {}, evaluate(req) {
      const verdicts = approved(req);
      const extra = req.criteria.findIndex(item => item.includes(reports[1].requirement));
      if (extra >= 0) verdicts[extra] = { choice: "excess", reason: "private reviewer notes" };
      return verdicts;
    },
  });
  assert.deepEqual(result.goals.reports, reports.slice(0, 1));
});

test("only a restriction coverage rejection shows unquoted passages for inspection, never as new fixed goals", async () => {
  const lead = "Trace the source.";
  const limit = "Keep generated files intact.";
  const repeated = "Read A.";
  const tail = "Inspect contents with the viewer.";
  const brief = `${lead} ${repeated} ${limit} ${repeated} Keep data private. ${tail}`;
  const constraints = [limit, repeated, "Keep data", "data private."];
  for (const restrictions of [true, false]) {
    const request = { ...run, brief, policy: { editing: "report", commands: "inspect" } };
    const candidate = { proposal: "inspect", verification: { method: "read" }, outcomes: [lead], constraints, reports: [] };
    let attempts = 0;
    const result = await plan(request, { role: "plan", inputs: [], pass: "plan" }, {
      ask(role, prompt) {
        if (!attempts++) return JSON.stringify(candidate);
        const hint = prompt.split("\n").find(line => line.startsWith("Passages to inspect:"));
        if (restrictions) {
          assert.deepEqual(JSON.parse(hint.slice(hint.indexOf("["))), [`${lead} ${repeated}`, `${repeated} Keep data private. ${tail}`]);
        } else assert.equal(hint, undefined);
        return JSON.stringify({ ...candidate, constraints: [limit, repeated, "Keep data private.", tail] });
      },
      progress() {}, evaluate(req) {
        const verdicts = approved(req);
        if (attempts === 1) {
          const index = req.criteria.findIndex(item => item.startsWith(restrictions ? "Are all explicit user prohibitions" : "Does the plan cover"));
          verdicts[index] = { choice: "incomplete" };
        }
        return verdicts;
      },
    });
    assert.deepEqual(result.goals.constraints, [limit, repeated, "Keep data private.", tail]);
  }
});

test("interruption during assessment resumes the pending candidate and clears state on approval", async () => {
  const step = { role: "plan", inputs: [], pass: "plan" };
  const request = { ...run };
  const input = JSON.stringify({ ...goals, proposal: candidate.proposal, verification: candidate.verification });
  await assert.rejects(plan(request, step, {
    ask: () => input, progress() {}, evaluate() { throw new Error("interrupted assessment"); },
  }), /interrupted assessment/);
  const resumed = { ...run, planningState: request.checkpoint };
  const result = await plan(resumed, step, {
    ask: () => assert.fail("already submitted"), progress() {}, evaluate: approved,
  });
  assert.deepEqual(result, { ...candidate, preserved: [] });
  assert.equal(resumed.planningState, undefined);
});

test("interrupted corrections preserve rejected candidates, feedback and the original submission bound", async () => {
  const step = { role: "plan", inputs: [], pass: "plan" };
  for (const repeat of [true, false]) {
    let request = { ...run };
    let submitted = 0;
    const rejected = { ...goals, verification: candidate.verification };
    const env = {
      progress() {},
      evaluate(req) {
        const verdicts = approved(req);
        verdicts[0] = { choice: "excess" };
        return verdicts;
      },
    };
    const submit = () => JSON.stringify({ ...rejected, proposal: `Candidate ${++submitted}` });
    for (let i = 1; i <= 2; i++) {
      await assert.rejects(plan(request, step, { ...env, ask: () => {
        if (submitted === i) throw new Error("interrupted correction");
        return submit();
      } }), /interrupted correction/);
      request = { ...run, planningState: request.checkpoint };
    }
    await assert.rejects(plan(request, step, { ...env, ask(role, prompt) {
      assert.match(prompt, /Candidate 2/);
      assert.match(prompt, /excess/);
      if (submitted >= 3) assert.fail("extra proposal");
      return repeat ? JSON.stringify({ ...rejected, proposal: "Candidate 1" }) : submit();
    } }), error => error.terminal && (repeat ? /unchanged/ : /Plan limit\./).test(error.message));
  }
});

test("unchanged and exhausted plan corrections both stop without granting a fresh retry on resume", async () => {
  const step = { role: "plan", inputs: [], pass: "plan" };
  for (const repeat of [true, false]) {
    const fixed = { ...run, goals, verification: candidate.verification, preserved: [] };
    let proposals = 0;
    await assert.rejects(plan(fixed, step, {
      ask: () => JSON.stringify({ proposal: repeat ? "Same" : `Approach ${++proposals}`, verification: { method: "inspect", commands: [] } }),
      progress() {}, evaluate: () => assert.fail("cannot drop approved commands"),
    }), error => error.terminal && /Plan limit/.test(error.message));
  }
});

test("a new approach cannot replace, reorder or duplicate approved commands", async () => {
  const fixed = { ...run, goals, verification: candidate.verification, preserved: [] };
  const step = { role: "plan", inputs: [], pass: "plan" };
  const submissions = [commands.toReversed(), [...commands, commands[1]], undefined];
  const result = await plan(fixed, step, {
    ask: () => JSON.stringify({ proposal: "Use integer sums", verification: { method: "verify result", commands: submissions.shift() } }),
    progress() {}, evaluate(req) {
      assert.deepEqual(req.evidence.verification.commands, commands);
      return approved(req);
    },
  });
  assert.deepEqual(result.verification.commands, commands);
  assert.equal(result.goals, goals);
});
