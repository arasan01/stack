import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(`../skills/${path}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const mode = path => read(`arasan01-mode/${path}`);
const workflow = mode("workflows.md");
const section = (text, title) => text.split(`## ${title}\n`)[1]?.split("\n## ")[0] ?? "";

test("delivery paths share cleanup before verification and independent review", () => {
  const delivery = section(workflow, "Preparing a change");
  expect(delivery).toMatch(/skill:unslop.*skill:no-comments.*verify.*independent correctness review/is);
  expect(delivery).toMatch(/unchanged.*(diff|patch).*context/i);
  expect(delivery).toMatch(/(change|edit).*repeat.*verification.*review/i);
  for (const playbook of ["feature", "opening-a-pr", "autopilot-full"]) {
    const text = mode(`playbooks/${playbook}.md`);
    expect(text).toContain("../workflows.md#preparing-a-change");
    expect(text).not.toMatch(/skill:no-comments|skill:unslop/);
  }
});

test("a worker can recover the same task boundaries as the parent", () => {
  const worker = mode("worker.md");
  expect(worker).toContain("SKILL.md#working-together");
  const shared = section(mode("SKILL.md"), "Working together");
  const recovery = shared.split("\n").find(line => /compaction/i.test(line)) ?? "";
  for (const signal of [/role/i, /scope/i, /user decisions/i, /decision log/i, /unfinished/i, /stop/i, /task/i]) {
    expect(recovery).toMatch(signal);
  }
});

test("the index preserves when to load measurement and context guidance", () => {
  const index = mode("principles.md").split("\n");
  const entry = name => index.find(line => line.startsWith(`- **${name}`)) ?? "";
  expect(entry("Explain the Number")).toMatch(/measur.*trust.*report.*act/i);
  expect(entry("Guard the Context Window")).toMatch(/(repeated reads|re-?read).*parallel/i);
});

test("general review does not implicitly request an implementation comment audit", () => {
  expect(section(workflow, "Select helpers")).not.toContain("skill:no-comments");
  expect(section(workflow, "Preparing a change")).toMatch(/implementation.*skill:no-comments/i);
  expect(section(workflow, "Preparing a change")).toMatch(/read-only/i);
  expect(read("arasan01-help/choose.md")).toContain("skill:no-comments");
});

test("PR writing routes to technical writing and then prose editing without a return edge", () => {
  const pr = read("make-pr-easy-to-review/SKILL.md");
  const writing = read("technical-writing/SKILL.md");
  expect(pr).toContain("skill:technical-writing");
  expect(pr).not.toContain("skill:unslop");
  expect(writing).toContain("skill:unslop");
  expect(writing).not.toContain("skill:make-pr-easy-to-review");
});

test("shared bot classifications contain no instructions to act on threads", () => {
  const rubric = mode("references/bugbot-triage.md");
  expect(rubric).toMatch(/read-only/i);
  const decisions = section(rubric, "Decision rubric");
  for (const label of ["fix", "dismiss", "ask"]) expect(decisions).toContain("`" + label + "`");
  expect(decisions).not.toMatch(/\b(reply|push|resolve|commit|post|edit)\b/i);
  for (const caller of [read("babysit/SKILL.md"), mode("playbooks/babysit.md")]) {
    expect(caller).toContain("references/bugbot-triage.md");
    expect(caller).toMatch(/resolve threads only when authorized/i);
  }
  expect(read("get-pr-comments/SKILL.md")).toContain("references/bugbot-triage.md");
});
