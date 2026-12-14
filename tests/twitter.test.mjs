import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";

test("FxTwitter URL routing and response handling without network access", () => {
  const result = spawnSync("python3", ["-B", "tests/twitter_test.py"], { encoding: "utf8" });
  expect(result.status, result.stderr).toBe(0);
});
