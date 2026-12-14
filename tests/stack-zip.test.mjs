import { readFileSync } from "node:fs";
import { test, expect } from "bun:test";
import { spawnSync } from "node:child_process";

test("ChatGPT ZIP planning and read-back", () => {
  const run = spawnSync("python3", ["tests/stack_zip_test.py"], { encoding: "utf8" });
  expect(run.status, run.stderr).toBe(0);
});

test("Work and Codex prompt covers personal and workspace installs", () => {
  const readme = readFileSync("README.md", "utf8").replaceAll("\r\n", "\n");
  const setup = readFileSync("skills/arasan01-help/references/setup-chatgpt.md", "utf8");
  const section = readme.split("### ChatGPT Work / Codex")[1].split(/^##+ /m)[0];
  const prompts = [...section.matchAll(/```text\n([\s\S]*?)```/g)];
  expect(prompts).toHaveLength(1);
  const prompt = prompts[0][1];
  expect(prompt).toContain("https://github.com/arasan01/stack/releases/latest");
  expect(prompt).toContain("stack-<バージョン>.zip");
  expect(prompt).toContain("skills/arasan01-help/references/setup-chatgpt.md");
  expect(prompt).not.toContain("添付");
  expect(prompt).not.toMatch(/\d+\.\d+\.\d+/);
  expect(prompt).toContain("ワークスペース");
  expect(prompt).toContain("「自分用の実行手順」");
  expect(setup).toContain("## 自分用の実行手順");
  expect(setup).toContain("list_owned_personal_plugins");
  expect(setup).toContain("get_plugin_metadata");
  expect(setup).toContain('"ownership_confirmed":true');
  expect(setup).toContain("stack_zip.py sync stack.zip pages.json");
  expect(setup).not.toMatch(/codex plugin (?:add stack@|marketplace add arasan01\/stack)/);
  expect(readme).not.toContain("この Codex の個人用に stack");
});
