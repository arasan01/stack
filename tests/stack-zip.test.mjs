import { test, expect } from "bun:test";
import { spawnSync } from "node:child_process";

test("ChatGPT ZIP planning and read-back", () => {
  const run = spawnSync("python3", ["tests/stack_zip_test.py"], { encoding: "utf8" });
  expect(run.status, run.stderr).toBe(0);
});
