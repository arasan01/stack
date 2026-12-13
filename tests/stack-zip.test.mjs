import { readFileSync } from "node:fs";
import { test, expect } from "bun:test";
import { spawnSync } from "node:child_process";

test("ChatGPT ZIP planning and read-back", () => {
  const run = spawnSync("python3", ["tests/stack_zip_test.py"], { encoding: "utf8" });
  expect(run.status, run.stderr).toBe(0);
});

test("Work and Codex prompts use the same personal release channel", () => {
  const readme = readFileSync("README.md", "utf8");
  const setup = readFileSync("skills/arasan01-help/references/setup.md", "utf8");
  const section = readme.split("### ChatGPT Work / Codex")[1].split("\n### ")[0];
  const prompts = [...section.matchAll(/```text\n([\s\S]*?)```/g)];
  expect(prompts).toHaveLength(2);
  for (const [, prompt] of prompts) {
    expect(prompt).toContain("https://github.com/arasan01/stack/releases/latest");
    expect(prompt).toContain("stack-<バージョン>.zip");
    expect(prompt).toContain("skills/arasan01-help/references/setup.md");
    expect(prompt).not.toContain("添付");
  }
  expect(setup).not.toMatch(/codex plugin (?:add stack@|marketplace add arasan01\/stack)/);
  expect(readme).not.toContain("この Codex の個人用に stack");
});
