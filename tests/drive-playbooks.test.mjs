import { test } from "bun:test";
import assert from "node:assert/strict";
import { judge } from "../omp/rails/judge.js";
import { parsePlaybook, playbooks, selectPlaybook } from "../omp/rails/playbooks.js";

const requests = {
  investigation: "Reproduce the empty order failure and report only.",
  design: "Propose an API for empty orders. Stop at the design.",
  "bug-fix": "Fix empty orders returning NaN.",
  feature: "Add a receipt download to the order screen.",
  refactoring: "Split order calculation from rendering, keeping all totals unchanged.",
  "perf-issue": "Measure checkout and reduce its latency without losing orders.",
};

test("each selection asks OMP one categorical question about the original request", async () => {
  const sessionManager = { getSessionId: () => "active" };
  const pi = { pi: { AgentRegistry: { global: () => new Map([["main", { session: { sessionManager } }]]) } } };
  const ctx = { agent: { id: "main" }, sessionManager };
  for (const [id, brief] of Object.entries(requests)) {
    let asked = false;
    const evaluate = judge(() => ({ judge({ questions, state }) {
      assert.equal(asked, false);
      asked = true;
      assert.equal(state.brief, brief);
      assert.equal(state.evidence.purpose, "routing");
      const [key] = Object.keys(questions);
      assert.equal(Object.keys(questions).length, 1);
      assert.equal(questions[key].type, "choice");
      assert.deepEqual(Object.keys(questions[key].criteria).sort(), [...Object.keys(requests), "indeterminate"].sort());
      return { answers: { [key]: { type: "choice", choice: id } } };
    } }));
    const selected = await selectPlaybook(brief, request => evaluate(pi, ctx, request, new AbortController().signal));
    assert.ok(asked);
    assert.equal(selected.id, id);
    assert.ok(selected.instructions.startsWith("### "));
    assert.doesNotMatch(selected.instructions, /```drive/);
  }
});

test("selection cannot compose, default or let other metadata override a label", async () => {
  const brief = "Plan and fix the bug if approved.";
  for (const invalid of [undefined, {}, [], [{}], [{ choice: "indeterminate" }], [{ choice: "unknown" }],
    [{ choice: "toString" }], [{ choice: "__proto__" }], [{ choice: ["feature"] }], [{ choice: "feature" }, { choice: "design" }]]) {
    await assert.rejects(selectPlaybook(brief, () => invalid), { message: /playbook selection/, terminal: true });
  }
  const selected = await selectPlaybook(brief, () => [{ choice: "design", edit: true, steps: ["implement"] }]);
  assert.equal(selected, playbooks.design);
  assert.ok(!selected.steps.some(step => step.role === "implement"));
});

test("bundled flows distinguish reports, reviewed designs, reproduction, compatibility and measurement", () => {
  const path = id => playbooks[id].steps.map(step => step.role);
  assert.deepEqual(path("investigation"), ["investigate", "plan", "verify", "answer"]);
  assert.deepEqual(path("design"), ["investigate", "plan", "design-review", "verify", "answer"]);
  assert.deepEqual(path("feature"), ["investigate", "plan", "design-review", "baseline", "implement", "verify", "review", "answer"]);
  assert.deepEqual(path("refactoring"), ["investigate", "plan", "baseline", "implement", "verify", "review", "answer"]);
  for (const id of ["bug-fix", "perf-issue"]) {
    assert.deepEqual(path(id), ["investigate", "plan", "baseline", "diagnose", "implement", "verify", "review", "answer"]);
  }
  const stage = (id, role) => playbooks[id].steps.find(step => step.role === role);
  assert.equal(stage("bug-fix", "review").on.defect, "diagnose");
  assert.equal(stage("perf-issue", "review").on.defect, "implement");
  assert.equal(stage("perf-issue", "verify").skill, "benchmark-checklist");
  assert.ok(stage("refactoring", "verify").inputs.includes("baseline"));
});

function revised(id, revise) {
  const { when, acceptance, steps } = playbooks[id];
  const definition = structuredClone({ when, acceptance, steps });
  revise(definition, role => definition.steps.find(step => step.role === role));
  return parsePlaybook(id, `### Guide\r\n\r\n\`\`\`drive\r\n${JSON.stringify(definition)}\r\n\`\`\`\r\n`);
}

test("an additional playbook can choose its own review steps within role boundaries", () => {
  const { steps } = playbooks.investigation;
  const review = playbooks.design.steps.find(step => step.role === "design-review");
  const acceptance = { collect: "Locate the constraints referenced by the proposal.", criterion: "The assessment addresses the requested constraints." };
  const definition = { when: "Assess a proposed change.", acceptance, steps: [steps[0], steps[1], review, ...steps.slice(2)] };
  const book = parsePlaybook("proposal-assessment", `### Assessment\n\`\`\`drive\n${JSON.stringify(definition)}\n\`\`\``);
  assert.equal(book.steps[2].on.design, "plan");
  assert.deepEqual(book.acceptance, acceptance);
  assert.throws(() => { book.acceptance.criterion = "Approve anything."; }, TypeError);
});

test("trusted edits can change a recovery path but cannot mutate a running playbook", () => {
  const changed = revised("bug-fix", (_, stage) => { stage("review").on.defect = "implement"; });
  const review = changed.steps.find(step => step.role === "review");
  assert.equal(review.on.defect, "implement");
  assert.throws(() => { review.on.defect = "answer"; }, TypeError);
  assert.throws(() => review.inputs.push("notes"), TypeError);
});

test("reports and changes both require a complete acceptance contract before dispatch", () => {
  for (const id of ["investigation", "feature"]) {
    for (const revise of [
      book => { delete book.acceptance; },
      book => { book.acceptance = null; },
      book => { delete book.acceptance.collect; },
      book => { book.acceptance.collect = " "; },
      book => { book.acceptance.criterion = []; },
      book => { book.acceptance.criterion = "\n"; },
      book => { book.acceptance.approve = true; },
    ]) assert.throws(() => revised(id, revise), /acceptance/);
  }
});

test("reject broken definitions before dispatch, including unsafe disclosures and skipped gates", () => {
  for (const bad of ["", "### prose", "### Guide\n```drive\n{\n```", "### Guide\n```drive\n{}\n```\n```drive\n{}\n```"]) {
    assert.throws(() => parsePlaybook("feature", bad));
  }
  for (const revise of [
    book => { book.when = " "; }, book => { book.run = true; }, book => { book.steps = []; },
    book => { book.steps.reverse(); }, book => { book.steps.push(book.steps.at(-1)); },
    book => { book.steps = book.steps.filter(step => step.role !== "review"); },
    (_, stage) => { stage("plan").skill = "../how"; }, (_, stage) => { stage("verify").skill = "not-a-skill"; },
    (_, stage) => { stage("diagnose").pass = ""; }, (_, stage) => { stage("implement").inputs = []; },
    (_, stage) => { stage("review").inputs.push("notes"); }, (_, stage) => { stage("verify").inputs.push("proposal"); },
    (_, stage) => { stage("review").on.evidence = "implement"; }, (_, stage) => { stage("verify").on.evidence = "answer"; },
    (_, stage) => { stage("answer").on = {}; }, (_, stage) => { stage("answer").on.reply = "missing"; },
    (_, stage) => { stage("review").role = "unknown"; },
  ]) assert.throws(() => revised("bug-fix", revise), /Invalid Drive playbook/);
  assert.throws(() => revised("feature", (_, stage) => { stage("review").on.defect = "diagnose"; }), /recovery/);
  assert.throws(() => revised("investigation", book => { book.steps.splice(2, 0, playbooks.feature.steps.find(step => step.role === "baseline")); }), /safety gate/);
});
