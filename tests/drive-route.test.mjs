import { test } from "bun:test";
import assert from "node:assert/strict";
import { permissions, prerequisite, remedy, decide, applicableReports, repairCollection, independentRender, validateInstructions, assessFailures } from "../omp/rails/route.js";
import { parsePlan, phases, planConflict, requirements } from "../omp/rails/contract.js";

function select(...labels) {
  return async ({ criteria, choices }) => criteria.map((criterion, i) => {
    assert.ok(Object.hasOwn(choices[i], labels[i]));
    return { criterion, choice: labels[i] };
  });
}

test("permissions distinguish a conditional comparison from read-only render inspection", async () => {
  assert.deepEqual(await permissions("Fix only if slower", req => req.choices[0].baseline
    ? select("baseline")(req) : select("conditional", "run", "none")(req)),
    { editing: "conditional", commands: "run", images: "none", baseline: "baseline" });
  assert.deepEqual(await permissions("Inspect screenshot without commands", select("report", "forbidden", "render")),
    { editing: "report", commands: "forbidden", images: "render", baseline: "skip" });
});

test("only authorized edits with execution can ask for a pre-change check", async () => {
  for (const [editing, commands] of [["report", "run"], ["report", "inspect"], ["edit", "forbidden"], ["conditional", "inspect"]]) {
    const policy = await permissions("check", req => {
      assert.ok(!req.choices.some(item => item.baseline));
      return select(editing, commands, "none")(req);
    });
    assert.equal(policy.baseline, "skip");
  }
});

function proposal(commands, reports = []) {
  return parsePlan({ proposal: "Check totals", verification: { method: "Observe the empty total", commands },
    outcomes: ["Empty total is zero"], constraints: [], reports });
}

test("discretionary checks can be selected during collection and repair without becoming goals", async () => {
  const brief = "Fix the empty total.";
  const policy = await permissions(brief, select("edit", "optional", "none"));
  assert.deepEqual(phases(policy), ["post-change"]);
  assert.equal(requirements(policy).execution, undefined);
  const plan = proposal();
  assert.equal(planConflict(plan, policy, brief), undefined);
  assert.equal(await repairCollection(brief, policy, plan.verification, ["empty total"], select("checks")), "checks");
  assert.ok(planConflict(proposal([{ phase: "post-change", command: "bun test" }]), policy, brief));
});

test("reproduction requires execution, not a command invented by the planner", async () => {
  const brief = "Reproduce the empty total problem without changing the workspace.";
  const policy = await permissions(brief, select("report", "run", "none"));
  assert.ok(requirements(policy).execution);
  assert.deepEqual(phases(policy), ["report"]);
  assert.equal(planConflict(proposal(), policy, brief), undefined);
  assert.ok(planConflict(proposal([{ phase: "report", command: "bun test" }]), policy, brief));
});

test("temporary measurement code needs execution but not a project edit or preselected command", async () => {
  const brief = "Write and run a temporary probe in the checkout to measure totals. Leave the project alone.";
  const policy = await permissions(brief, select("report", "run", "none"));
  assert.equal(policy.editing, "report");
  assert.deepEqual(phases(policy), ["report"]);
  const plan = proposal();
  assert.equal(planConflict(plan, policy, brief), undefined);
  const context = { stage: "verify", kind: "command", policy, verification: plan.verification };
  const check = (command, choice) => validateInstructions(brief, select(choice), context, [command]);
  const discovery = await check("node --version", "valid");
  assert.equal(discovery.rejected, "");
  for (const choice of ["excess", "conflict"]) {
    const declined = await check("npm publish", choice);
    assert.ok(declined.rejected);
    assert.deepEqual(declined.choices, [choice]);
  }
  const unresolved = await check("node probe.mjs", "indeterminate");
  assert.ok(unresolved.rejected);
  assert.deepEqual(unresolved.choices, ["indeterminate"]);
});

test("only explicit command uncertainty reaches the collector as a refusal", async () => {
  const validate = (kind, answer) => validateInstructions("check totals", () => answer, { kind }, ["check"]);
  await assert.rejects(validate("instructions", [{ choice: "indeterminate" }]), /Indeterminate/);
  for (const answer of [[], undefined, { length: 1, 0: { choice: "valid" } }, [{}], [{ choice: ["indeterminate"] }],
    [{ choice: "unknown" }], [{ choice: "__proto__" }], [{ choice: "valid" }, { choice: "indeterminate" }]]) {
    await assert.rejects(validate("command", answer), /Incomplete|Invalid/);
  }
});

test("exclusive commands apply to every authorized comparison phase without substitutions", async () => {
  const brief = "Run only `bun test` before and after the fix.";
  const policy = await permissions(brief, req => req.choices[0].baseline
    ? select("baseline")(req) : select("edit", "limited", "none")(req));
  assert.ok(requirements(policy).execution);
  const before = { phase: "pre-change", command: "bun test" };
  const after = { phase: "post-change", command: "bun test" };
  assert.equal(planConflict(proposal([before, after]), policy, brief), undefined);
  for (const commands of [[], [before], [after], [after, before], [before, { ...after, command: "bun test --watch" }]]) {
    assert.ok(planConflict(proposal(commands), policy, brief));
  }
});

test("a command inside an explicit literal must include every argument, including for reporting only", () => {
  const policy = { commands: "run", editing: "report" };
  const phase = "report";
  const command = "node -e \"f('a')\"";
  const literal = `Run \`${command}\` and report it.`;
  assert.equal(planConflict(proposal([{ phase, command }]), policy, literal), undefined);
  for (const quoted of [`「${literal}」`, `"${literal}"`, `“${literal}”`, `'${literal}'`]) {
    assert.equal(planConflict(proposal([{ phase, command }]), policy, quoted), undefined);
    assert.ok(planConflict(proposal([{ phase, command: "node -e" }]), policy, quoted));
  }
  assert.equal(planConflict(proposal([{ phase, command }]), policy, `Run ${command} now`), undefined);
  const quotedExe = '"./my program" --test';
  assert.equal(planConflict(proposal([{ phase, command: quotedExe }]), policy, `Run ${quotedExe} now`), undefined);
  for (const brief of [literal, "Run `node -e 1`", "Run ``node -e 1``"]) {
    assert.ok(planConflict(proposal([{ phase, command: "node -e" }]), policy, brief));
    for (const event of ["executed", "not-executed", "succeeded", "failed"]) {
      for (const partial of ["node -e", "deploy"]) {
        const reports = [{ requirement: "show results", when: { event, command: partial, phase } }];
        assert.ok(planConflict(proposal([], reports), policy, brief));
      }
    }
  }
  assert.equal(planConflict(proposal([{ phase, command: "node -e" }]), policy, "Don't use `node -e 1`; run `node -e`."), undefined);
  for (const brief of ["「修正後に bun test だけを実行して」", "“Run bun test only”", '"Run bun test only"', "'Run bun test only'"]) {
    assert.equal(planConflict(proposal([{ phase, command: "bun test" }]), policy, brief), undefined);
  }
});

test("only equal complete backtick runs delimit a command with embedded backticks", () => {
  const policy = { commands: "run", editing: "report" };
  for (const [delimiter, command] of [["``", "echo `date` now"], ["`", "echo ``date`` now"], ["```", "echo ``date`` now"]]) {
    const brief = `Run ${delimiter}${command}${delimiter} once`;
    const conflict = value => planConflict(proposal([{ phase: "report", command: value }]), policy, brief);
    assert.equal(conflict(command), undefined);
    for (const partial of ["echo", "date", "now"]) assert.ok(conflict(partial));
  }
});

test("execution triggers remain inactive without authorization and cannot name unrelated phases", async () => {
  const brief = "No commands. If `test` runs, report it. Otherwise say so.";
  const policy = { editing: "report", commands: "forbidden", baseline: "skip" };
  const reports = ["executed", "not-executed"].map(event => ({ requirement: event, when: { event, phase: "report", command: "test" } }));
  assert.equal(planConflict(proposal([], reports), policy, brief), undefined);
  const choices = await applicableReports(brief, reports, { phase: "report", checks: [] });
  assert.deepEqual(choices.map(item => item.choice), ["inapplicable", "applicable"]);
  for (const report of reports) {
    const bad = { ...report, when: { ...report.when, phase: "pre-change" } };
    assert.ok(planConflict(proposal([], [bad]), policy, brief));
  }
});

test("source-only work cannot gain execution through planning or repair", async () => {
  for (const commands of ["inspect", "forbidden"]) {
    const brief = "Inspect the code. Do not run `bun test`.";
    const policy = await permissions(brief, select("report", commands, "none"));
    assert.deepEqual(phases(policy), []);
    assert.equal(requirements(policy).execution, undefined);
    assert.ok(planConflict(proposal([{ phase: "report", command: "bun test" }]), policy, brief));
    assert.equal(await repairCollection(brief, policy, proposal().verification, [], () => assert.fail()), "sources");
  }
});

test("optional success and failure reports depend on actual execution, not the planner's command list", async () => {
  const brief = "If `bun test` fails, explain why.";
  const policy = await permissions(brief, select("report", "optional", "none"));
  const reports = ["succeeded", "failed", "not-executed"].map(event => ({
    requirement: event, when: { phase: "report", event, command: "bun test" },
  }));
  assert.equal(planConflict(proposal([], reports), policy, brief), undefined);
  const active = async checks => {
    const proof = { phase: "report", checks, controls: { permissions: policy } };
    const result = await applicableReports(brief, reports, proof);
    return result.filter(item => item.choice === "applicable").map(item => item.requirement);
  };
  assert.deepEqual(await active([]), ["not-executed"]);
  assert.deepEqual(await active([{ command: "bun test", succeeded: false }]), ["failed"]);
  await assert.rejects(active([{ command: "bun test" }]), /Unresolved/);
});

test("optional probe triggers survive required runs and retain earlier failures across attempts", async () => {
  const brief = "Run `npm test`. If you also run `npm run lint` and it fails, show the error.";
  const policy = await permissions(brief, select("report", "run", "none"));
  const required = [{ phase: "report", command: "npm test" }];
  const reports = ["failed", "succeeded", "not-executed"].map(event => ({
    requirement: event, when: { phase: "report", event, command: "npm run lint" },
  }));
  assert.equal(planConflict(proposal(required, reports), policy, brief), undefined);
  const latest = { phase: "report", checks: [{ command: "npm test", succeeded: true }] };
  const proof = { ...latest, controls: { permissions: policy, attempts: [latest], tools: {} } };
  const active = async () => {
    const result = await applicableReports(brief, reports, proof, undefined, undefined, required);
    return result.filter(item => item.choice === "applicable").map(item => item.requirement);
  };
  assert.deepEqual(await active(), ["not-executed"]);
  proof.controls.attempts.unshift({ phase: "report", checks: [{ command: "npm run lint", succeeded: false }] });
  assert.deepEqual(await active(), ["failed"]);
  const work = { brief, criteria: ["report failure"], lane: "answer", reportStart: 0 };
  const result = await decide(work, proof, undefined, select("met_attempt_0_0"));
  assert.match(result.judgments[0].evidence, /attempts\[0\]\.checks\[0\]/);
  const missing = [{ requirement: "error", when: { phase: "report", command: "npm test", event: "failed" } }];
  await assert.rejects(applicableReports(brief, missing, { phase: "report", checks: [] }, undefined, undefined, required), /Unresolved/);
});

test("a skipped conditional edit retains only independent image requirements", async () => {
  const policy = { editing: "conditional", images: "render", commands: "inspect" };
  assert.equal(await independentRender("Compare screenshots regardless.", policy, select("render")), true);
  assert.equal(await independentRender("Show the updated view if edited.", policy, select("none")), false);
  await assert.rejects(independentRender("Inspect if needed.", policy, select("indeterminate")), /Unresolved/);
});

test("an ambiguous permission or required baseline blocks the request", async () => {
  const labels = ["edit", "run", "none"];
  for (const i of labels.keys()) {
    await assert.rejects(permissions("fix", select(...labels.with(i, "indeterminate"))), /Unresolved/);
  }
  await assert.rejects(permissions("fix", req => req.choices[0].baseline
    ? select("indeterminate")(req) : select(...labels)(req)), /Unresolved/);
});

for (const [gate, alternatives] of [[prerequisite, ["edit", "report"]], [remedy, ["defect", "evidence", "refuted"]]]) {
  test(`${gate.name} requires one recognized decision`, async () => {
    for (const label of alternatives) assert.equal(await gate("fix", {}, select(label)), label);
    await assert.rejects(gate("fix", {}, select("indeterminate")), /Unresolved/);
    await assert.rejects(gate("fix", {}, async () => [{ choice: "other" }]));
  });
}

test("command conditions distinguish baseline, aggregate, individual, absent and unknown results", async () => {
  const proof = { phase: "post-change", baseline: [{ command: "a", succeeded: false }],
    checks: [{ command: "a", succeeded: true }, { command: "b", succeeded: false }] };
  const check = async (event, command, phase = "post-change") => {
    const reports = [{ requirement: "give details", when: { event, phase, command } }];
    const [result] = await applicableReports("report", reports, proof, undefined, () => assert.fail("known event went to a model"));
    return result.choice;
  };
  assert.equal(await check("failed", "a", "pre-change"), "applicable");
  assert.equal(await check("failed", "a"), "inapplicable");
  assert.equal(await check("succeeded", "a"), "applicable");
  assert.equal(await check("failed", null), "applicable");
  assert.equal(await check("executed", "b"), "applicable");
  assert.equal(await check("not-executed", "c"), "applicable");
  await assert.rejects(check("succeeded", "c"), /Unresolved/);
});

test("a discretionary negative probe can support a specific fixed goal without changing its exit record", async () => {
  const criterion = "Empty input still throws RangeError.";
  const judgments = [
    { lane: "acceptance", choice: "met", criterion: "Meets the request" },
    { lane: "outcome", choice: "missing", criterion: "Returns zero for missing input" },
    { lane: "preserve", choice: "met", criterion, evidence: "evidence.sources[0]" },
  ];
  const verification = { method: "Inspect empty input", commands: [{ phase: "post-change", command: "bun test" }] };
  const checks = [
    { command: "node --version", succeeded: true },
    { command: "node probe.js", succeeded: false, output: "RangeError: empty input" },
    { command: "bun test", succeeded: false, output: "failed test" },
    { command: "bun run build", succeeded: false, output: "build failed" },
  ];
  const preserved = [{ criterion, before: { path: "total.js", text: "if (!xs.length) throw new RangeError('empty input')" } }];
  const result = await assessFailures(criterion, verification, checks, judgments, req => {
    assert.deepEqual(req.evidence.preserved, preserved);
    assert.deepEqual(Object.keys(req.choices[0]).sort(), ["failed", "goal_0", "indeterminate", "invalid"]);
    assert.ok(req.choices[0].goal_0.includes(criterion));
    assert.notEqual(req.evidence.check.command, "bun test");
    return select(req.evidence.check.output === "RangeError: empty input" ? "goal_0" : "failed")(req);
  }, preserved);
  assert.deepEqual(result, [
    { index: 1, choice: "expected", criterion, evidence: "evidence.checks[1]" },
    { index: 2, choice: "failed" },
    { index: 3, choice: "failed" },
  ]);
  assert.equal(checks[1].succeeded, false);
  await assert.rejects(assessFailures(criterion, verification, checks, judgments, select("indeterminate")), /Unresolved/);
  const unrelated = await assessFailures(criterion, verification, [checks[1]], judgments.slice(0, 2), req => {
    assert.ok(!Object.hasOwn(req.choices[0], "goal_0"));
    return select("failed")(req);
  });
  assert.deepEqual(unrelated, [{ index: 0, choice: "failed" }]);
});

test("a mistaken discretionary probe does not excuse mandatory or genuine test failures", async () => {
  const verification = { method: "Compare totals", commands: [{ phase: "post-change", command: "check totals" }] };
  const checks = [
    { command: "probe --totlas", succeeded: false, output: "unknown option --totlas" },
    { command: "check totals", succeeded: false, output: "missing input" },
    { command: "test totals", succeeded: false, output: "assertion failed" },
    { command: "probe --totals", succeeded: true, output: "42" },
  ];
  const failures = await assessFailures("Run check totals", verification, checks, [], req => {
    assert.notEqual(req.evidence.check.command, "check totals");
    return select(req.evidence.check.command === "probe --totlas" ? "invalid" : "failed")(req);
  });
  assert.deepEqual(failures, [{ index: 0, choice: "invalid" }, { index: 1, choice: "failed" }, { index: 2, choice: "failed" }]);
});

test("a historical observation cannot serve as a link to a current outcome", async () => {
  const evidence = { investigation: [{ text: "old" }], baseline: [{ output: "old" }], sources: [{ text: "new" }] };
  for (const choice of ["baseline_0", "investigation_0", "brief"]) {
    await assert.rejects(decide({ brief: "fix", criteria: ["fixed"], lane: "outcome" }, evidence, undefined,
      async () => [{ choice: `met_${choice}` }]), /Invalid goal/);
  }
});

for (const lane of ["acceptance", "repair"]) test(`${lane} cannot rely on workspace hashes or previous assertions`, async () => {
  const work = { brief: "fix", criteria: ["singleton sum"], lane };
  const proof = { workspace: [{ path: "order.js", after: "hash" }], baseline: [{ output: "before" }], review: "fixed" };
  const absent = await decide(work, proof, undefined, () => assert.fail("no current records"));
  assert.equal(absent.unmet[0].choice, "missing");
  await assert.rejects(decide(work, { ...proof, sources: [{ text: "code" }] }, undefined,
    async () => [{ choice: "met_workspace_0" }]), /Invalid goal/);
});

test("read-only process proof combines roles without accepting source content as tool evidence", async () => {
  const tools = { verify: { succeeded: ["read"], failed: [] }, review: { succeeded: ["read"], failed: [] } };
  const proof = { controls: { tools }, workspace: [], sources: [{ tool: "read", path: "order.js", text: "not tool proof" }], baseline: [],
    checks: [{ command: "check", succeeded: true, output: "not tool proof" }] };
  const work = { brief: "Inspect with read", criteria: ["Inspect with read"], lane: "constraint" };
  const result = await decide(work, proof, [{ data: "not tool proof" }], req => {
    assert.deepEqual(req.evidence.controls.tools, tools);
    assert.deepEqual(req.evidence.sources, [{ tool: "read", path: "order.js" }]);
    assert.doesNotMatch(JSON.stringify(req), /not tool proof/);
    assert.equal(req.criteria.length, 1);
    assert.deepEqual(Object.keys(req.choices[0]).sort(), ["indeterminate", "met_activity", "missing", "violated"]);
    return select("met_activity")(req);
  });
  assert.match(result.judgments[0].evidence, /controls.tools/);
  await assert.rejects(decide(work, proof, undefined, select("indeterminate")), /Indeterminate goal/);
});

test("repair objections are tested against the requested behavior, not adopted as new requirements", async () => {
  const brief = "Keep total([]) throwing.";
  const objection = "Empty input should return zero.";
  const proof = { sources: [{ text: "if (!xs.length) throw Error()" }] };
  const result = await decide({ brief, criteria: [objection], lane: "repair" }, proof, undefined, req => {
    assert.equal(req.brief, brief);
    assert.match(req.criteria[0], /original brief.*resolve or refute/);
    assert.ok(req.criteria[0].includes(objection));
    return select("met_sources_0")(req);
  });
  assert.equal(result.judgments[0].criterion, objection);
  assert.equal(result.judgments[0].evidence, "evidence.sources[0]");
});

test("the brief establishes requested formatting; no reporting lane can cite the draft itself", async () => {
  const work = { brief: "Report total sales: $3 and $4 in one line.", criteria: ["one line", "sum", "grounded"], lane: "answer", reportStart: 2 };
  const proof = { answer: "$7" };
  const result = await decide(work, proof, undefined, select("met_brief", "met_brief", "met_brief"));
  assert.equal(result.unmet.length, 0);
  for (const index of [0, 1, 2]) {
    const labels = ["met_brief", "met_brief", "met_brief"].with(index, "met_answer");
    await assert.rejects(decide(work, proof, undefined, async () => labels.map(choice => ({ choice }))), /Invalid goal/);
  }
});

test("judgments bind each met goal to a supporting record, not a worker assertion", async () => {
  const work = { brief: "check layout", criteria: ["focus visible", "not clipped"], lane: "outcome" };
  const evidence = { paths: ["layout.png"], checks: [{ command: "check", output: "actual dimensions" }] };
  const images = [{ type: "image", mimeType: "image/png", data: "AA==" }];
  const result = await decide(work, evidence, images, req => {
    assert.deepEqual(req.images, images);
    return select("met_paths_0", "missing")(req);
  });
  assert.equal(result.judgments[0].evidence, "evidence.paths[0]");
  assert.deepEqual(result.unmet, [{ lane: "outcome", criterion: "not clipped", choice: "missing" }]);
  await assert.rejects(decide(work, evidence, images, select("met_checks_0", "indeterminate")), /Indeterminate/);
});
