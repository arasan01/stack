import { existsSync, readdirSync, readFileSync } from "node:fs";
import { judgmentError } from "./judge.js";

const skills = new URL("../../skills/", import.meta.url);
const bundled = new URL("arasan01-mode/playbooks/", skills);

// Role boundaries are ceilings, not defaults. A template must request each disclosure.
const roles = {
  investigate: { required: [] },
  plan: { required: ["observations", "findings"] },
  "design-review": { required: ["proposal"], on: { design: ["plan"] } },
  baseline: { required: ["findings"] },
  diagnose: { required: ["observations", "baseline", "findings"], on: { evidence: ["baseline"] } },
  implement: { required: ["observations", "findings"], optional: ["baseline", "proposal"] },
  verify: { required: ["findings"], optional: ["files", "baseline", "proposal"], on: { evidence: ["verify"] } },
  review: { required: ["files"], on: { defect: ["implement", "diagnose"], evidence: ["verify"] } },
  answer: { required: ["proof", "findings"], optional: ["observations", "proposal", "notes"], on: { reply: ["answer"], evidence: ["verify"] } },
};
const text = value => typeof value === "string" && value.trim() !== "";
const fields = (value, names) => value && typeof value === "object" && !Array.isArray(value)
  && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));

export function parsePlaybook(id, source) {
  function invalid(reason) {
    throw new Error(`Invalid Drive playbook ${id}: ${reason}`);
  }
  const markdown = source.replaceAll("\r\n", "\n");
  const blocks = markdown.split(/^```drive[ \t]*\n/m);
  if (!text(id) || !/^[a-z][a-z0-9-]*$/.test(id) || id === "indeterminate") invalid("reserved or invalid name");
  if (blocks.length !== 2 || !text(blocks[0]) || !/\n```\s*$/.test(blocks[1])) invalid("expected a single final drive block");
  const definition = JSON.parse(blocks[1].replace(/\n```\s*$/, ""));
  if (!fields(definition, ["when", "acceptance", "steps"]) || !text(definition.when) || !Array.isArray(definition.steps)) invalid("expected when, acceptance and steps");
  const { when, acceptance, steps } = definition;
  if (!fields(acceptance, ["collect", "criterion"]) || !text(acceptance.collect) || !text(acceptance.criterion)) invalid("acceptance requires collect and criterion");
  const edit = steps.some(step => step?.role === "implement");
  const seen = new Set();
  for (const step of steps) {
    if (!fields(step, ["role", "skill", "inputs", "pass", "on"])) invalid("invalid step fields");
    const { role, skill, inputs, pass, on } = step;
    if (!text(role) || !Object.hasOwn(roles, role) || seen.has(role)) invalid("unknown or duplicate role");
    seen.add(role);
    if (!text(skill) || !/^[a-z][a-z0-9-]*$/.test(skill) || !existsSync(new URL(`${skill}/SKILL.md`, skills))) invalid(`${role} skill`);
    if (!text(pass)) invalid(`${role} pass condition`);
    const { required, optional = [], on: edges = {} } = roles[role];
    if (!Array.isArray(inputs) || new Set(inputs).size !== inputs.length || required.some(key => !inputs.includes(key))
      || inputs.some(key => !required.includes(key) && !optional.includes(key))
      || (inputs.includes("baseline") && !seen.has("baseline"))
      || (role === "verify" && (inputs.includes("files") !== edit || (edit && inputs.includes("proposal"))))) invalid(`${role} inputs`);
    if (!fields(on, Object.keys(edges)) || Object.entries(on).some(([issue, target]) => !seen.has(target) || !edges[issue].includes(target))) invalid(`${role} recovery`);
    Object.freeze(inputs);
    Object.freeze(on);
    Object.freeze(step);
  }
  const finish = edit ? ["implement", "verify", "review", "answer"] : ["verify", "answer"];
  if (steps[0]?.role !== "investigate" || steps[1]?.role !== "plan"
    || finish.some((role, index) => steps.at(index - finish.length)?.role !== role)
    || (!edit && (seen.has("review") || seen.has("baseline")))) invalid("missing or misplaced safety gate");
  return Object.freeze({ id, when, instructions: blocks[0].trim(), acceptance: Object.freeze(acceptance), steps: Object.freeze(steps) });
}

function loadPlaybooks() {
  const books = Object.create(null);
  for (const file of readdirSync(bundled).sort()) {
    if (!file.endsWith(".md")) continue;
    const source = readFileSync(new URL(file, bundled), "utf8");
    if (!/^```drive\b/m.test(source)) continue;
    const book = parsePlaybook(file.slice(0, -3), source);
    books[book.id] = book;
  }
  if (!Object.keys(books).length) throw new Error("No executable Drive playbooks");
  return Object.freeze(books);
}

export const playbooks = loadPlaybooks();

const choices = Object.freeze({
  ...Object.fromEntries(Object.values(playbooks).map(book => [book.id, book.when])),
  indeterminate: "The outcome is unclear, contradictory or not covered by one playbook.",
});

export async function selectPlaybook(brief, evaluate) {
  const answers = await evaluate({
    brief,
    criteria: ["Which single playbook matches what the user wants delivered? Measuring, reproducing or comparing existing behavior for an answer is investigation, even when the user requires creating and running temporary code in a disposable checkout. A verification aid is not a project artifact. Select implementation only for a requested lasting change."],
    choices: [choices], evidence: { purpose: "routing" },
  });
  const id = answers?.[0]?.choice;
  if (!Array.isArray(answers) || answers.length !== 1 || typeof id !== "string" || !Object.hasOwn(playbooks, id)) {
    throw judgmentError("Indeterminate or invalid Drive playbook selection");
  }
  return playbooks[id];
}
