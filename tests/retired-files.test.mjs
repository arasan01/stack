import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("the release index identifies retired files and excludes paths still shipped", () => {
  const dir = mkdtempSync(join(tmpdir(), "stack-history-"));
  const archive = join(dir, "stack.zip");
  const git = (...args) => execFileSync("git", args, { cwd: dir });
  try {
    git("init", "-q");
    const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: dir, input: "old" }).toString().trim();
    for (const path of ["skills/old/SKILL.md", "skills/kept/SKILL.md", "README.md"]) {
      git("update-index", "--add", "--cacheinfo", "100644", blob, path);
    }
    git("-c", "user.name=Test", "-c", "user.email=test@example.org", "-c", "commit.gpgsign=false", "commit", "-qm", "fixture");
    git("tag", "v1.0.3");
    git("tag", "v1.2.0");
    git("archive", "--format=zip", "--output", archive, "HEAD", "--", "skills/kept");
    execFileSync("python3", [join(process.cwd(), "tools/stack-zip-index.py"), archive], { cwd: dir });
    const index = execFileSync("unzip", ["-p", archive, "skills/arasan01-help/references/release-index.json"]);
    expect(JSON.parse(index).previous).toEqual({
      "skills/old/SKILL.md": [createHash("sha256").update("old").digest("hex")],
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
