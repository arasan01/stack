import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

test("Codex asks to install missing ovnfs only for parallel edits and prefers an existing binary", () => {
  const root = mkdtempSync(join(tmpdir(), "stack 開発 & O'Brien $test "));
  try {
    const windows = process.platform === "win32";
    const { hooks } = JSON.parse(readFileSync(new URL("../hooks/hooks.json", import.meta.url), "utf8"));
    const [{ command, commandWindows }] = hooks.SessionStart[0].hooks;
    const shell = windows ? join(process.env.SystemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe") : "/bin/sh";
    const args = windows ? ["-NoProfile", "-NonInteractive", "-Command", commandWindows] : ["-c", command];
    const env = { PLUGIN_ROOT: root, PATH: windows ? root + ";" + dirname(shell) : root };
    if (windows) Object.assign(env, { SystemRoot: process.env.SystemRoot, PATHEXT: ".EXE", TEMP: tmpdir() });
    const run = () => execFileSync(shell, args, { env, cwd: root, input: "{}", encoding: "utf8" });
    const original = run();
    expect(original).toContain("Copy-on-Write virtual filesystem for separate source checkouts");
    expect(original).toContain("opting in installs ovnfs");
    expect(original).toContain(join(root, "hooks", "ovnfs", "SKILL.md"));
    expect(original).toContain(join(root, "skills", "arasan01-mode", "SKILL.md"));
    writeFileSync(join(root, windows ? "ovnfs.exe" : "ovnfs"), "#!/bin/sh\necho invoked > invoked\n", { mode: 0o755 });
    const enabled = run();
    expect(enabled).not.toContain("opting in installs");
    expect(enabled).toContain("prefer ovnfs");
    expect(enabled).toContain(join(root, "skills", "arasan01-mode", "SKILL.md"));
    expect(enabled).toContain(join(root, "hooks", "ovnfs", "SKILL.md"));
    expect(existsSync(join(root, "invoked"))).toBe(false);
    expect(existsSync(new URL("../hooks/ovnfs/SKILL.md", import.meta.url))).toBe(true);
    expect(existsSync(new URL("../skills/ovnfs/SKILL.md", import.meta.url))).toBe(false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
