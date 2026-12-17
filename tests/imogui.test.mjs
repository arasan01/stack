import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function check(source, text, claim = text) {
  const topic = mkdtempSync(join(tmpdir(), "imogui-"));
  try {
    mkdirSync(join(topic, "sources"));
    writeFileSync(join(topic, "sources", "survey.md"), source);
    const fact_ids = ["F1"];
    const synthesis = {
      schema_version: 1, profile: "light", date: "2026-01-01", period: "2025",
      title: "Survey", question: "Who responded?", naive_questions: ["How many replied?"],
      thesis: { statement: claim, core_mechanism: "Participation" },
      frameworks: [{ id: "M1", name: "Participation", predictions: [
        { pid: "M1.p1", statement: claim, registered: "before_facts", verdict: "supported", fact_ids },
      ] }],
      facts: [{ id: "F1", claim, source_type: "一次", origin: "Survey", quote: { file: "survey.md", line: 1, text } }],
      insights: [{ id: "I1", level: "mechanism", statement: claim, status: "confirmed", closure: "確定", fact_ids }],
      assumptions: [
        { id: "A1", statement: "Unique respondents", is_conventional: true, if_broken: "Overcount" },
        { id: "A2", statement: "All replies logged", is_conventional: false, if_broken: "Undercount" },
      ],
      steps: [{ id: "S1", question: "Participation?", conclusion: claim, assumption_ids: ["A1"], support_fids: fact_ids,
        rejected_alternative: { name: "Duplicates", strongest_case: "Repeat submissions", why_rejected: "Unique IDs" } }],
      audit: { auditor_context: "independent_thread", findings: [] },
      report: {
        summary: { answer: `${claim}[1]`, key_points: ["Survey results[1]"] },
        sections: [{ step_id: "S1", heading: "Results", paragraphs: [`${claim}[1]`] }],
        footnotes: [{ n: 1, text: "Survey", fact_ids }],
        topic_coverage: [{ request: "Participation", section_heading: "Results" }],
      },
    };
    writeFileSync(join(topic, "synthesis.json"), JSON.stringify(synthesis));
    const result = spawnSync("python3", ["skills/imogui/scripts/imogui.py", "check", topic, "--strict", "--json"], { encoding: "utf8" });
    const report = JSON.parse(result.stdout);
    expect(result.status, result.stderr).toBe(report.status === "PASS" ? 0 : 1);
    return report;
  } finally {
    rmSync(topic, { recursive: true, force: true });
  }
}

for (const value of ["50", "5.2", "5,000", "5．2", "5，000"]) {
  test(`imogui rejects a 5 percent claim clipped from ${value}`, () => {
    const report = check(`The response rate was ${value} percent.`, "The response rate was 5…percent.", "5 percent");
    expect(report.status).toBe("FAIL");
    expect(report.errors.join("\n")).toContain("survey.md:1");
  });
}

test("imogui checks both sides of separators and the final fragment", () => {
  for (const text of ["Count…1", "Count…1,", "200.5 replies", "Count…1,200."]) {
    const report = check("Count: 1,200.5 replies", text);
    expect(report.errors.join("\n"), text).toContain("survey.md:1");
  }
});

test("imogui skips partial matches and accepts whole numbers next to punctuation", () => {
  const report = check("50 replies, then 5, then 1,200.5.", "5…then 1,200.5");
  expect(report.status, report.errors.join("\n")).toBe("PASS");
});
