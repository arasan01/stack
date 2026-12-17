import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/human-interface-design/scripts/pair-review.mjs', import.meta.url));

test('deliver matched captures in opposite orders without exposing source names or notes', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'design-pair-'));
  const run = () => Bun.spawnSync([process.execPath, script, 'review', 'oak', 'elm'], { cwd });
  try {
    for (const name of ['oak', 'elm']) {
      mkdirSync(join(cwd, name));
      writeFileSync(join(cwd, name, 'initial.png'), name);
      writeFileSync(join(cwd, name, 'decision.txt'), 'private');
    }
    writeFileSync(join(cwd, 'oak/return.webp'), 'oak revisit');
    expect(run().exitCode).not.toBe(0);
    writeFileSync(join(cwd, 'elm/return.webp'), 'elm revisit');
    const result = run();
    expect(result.exitCode).toBe(0);
    const key = JSON.parse(result.stdout.toString());
    expect(key.states).toEqual(['initial.png', 'return.webp']);
    expect(key.a.toSorted()).toEqual(['elm', 'oak']);
    expect(key.b).toEqual(key.a.toReversed());
    for (const order of ['a', 'b']) {
      const folder = join(cwd, 'review', order);
      expect(readdirSync(folder).sort()).toEqual(['01-1.png', '01-2.png', '02-1.webp', '02-2.webp']);
      for (const [i, name] of key[order].entries()) {
        expect(readFileSync(join(folder, `01-${i + 1}.png`), 'utf8')).toBe(name);
        expect(readFileSync(join(folder, `02-${i + 1}.webp`), 'utf8')).toBe(`${name} revisit`);
      }
    }
    expect(run().exitCode).not.toBe(0);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
