import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readRender } from '../omp/rails/render.js';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

async function fixture(body) {
  const root = mkdtempSync(join(tmpdir(), 'stack-render-'));
  const cwd = join(root, 'project');
  try {
    mkdirSync(join(cwd, 'shots'), { recursive: true });
    writeFileSync(join(cwd, 'shots/view.png'), png);
    await body(cwd);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('returns the original render with MIME determined by decoded content', () => fixture(async (cwd) => {
  assert.deepEqual(await readRender(cwd, 'shots/view.png', []), {
    type: 'image', mimeType: 'image/png', data: png.toString('base64'),
  });
  const jpeg = await new Bun.Image(png).jpeg().buffer();
  writeFileSync(join(cwd, 'shots/view.png'), jpeg);
  assert.deepEqual(await readRender(cwd, 'shots/view.png', []), {
    type: 'image', mimeType: 'image/jpeg', data: jpeg.toString('base64'),
  });
}));

test('rejects unknown policy, overlapping restrictions, absolute paths and traversal', () => fixture(async (cwd) => {
  await assert.rejects(readRender(cwd, 'shots/view.png'), /restrictedFolders/);
  await assert.rejects(readRender(cwd, 'shots/view.png', ['shots']), /restricted folder/);
  writeFileSync(join(cwd, '../outside.png'), png);
  for (const path of [null, '', join(cwd, 'shots/view.png'), 'C:\\shots\\view.png', '../outside.png', 'shots/../shots/view.png']) {
    await assert.rejects(readRender(cwd, path, []), /workspace-relative/);
  }
}));

test('rejects file and directory links, directories and named pipes', () => fixture(async (cwd) => {
  symlinkSync('shots/view.png', join(cwd, 'link.png'));
  symlinkSync('shots', join(cwd, 'alias'));
  writeFileSync(join(cwd, '../outside.png'), png);
  symlinkSync('..', join(cwd, 'escape'));
  execFileSync('mkfifo', [join(cwd, 'pipe.png')]);
  for (const path of ['link.png', 'alias/view.png', 'escape/outside.png', 'shots', 'pipe.png']) {
    await assert.rejects(readRender(cwd, path, []), /regular file/);
  }
}));

test('rejects oversized files, unsupported formats and PNGs without decoded pixels', () => fixture(async (cwd) => {
  const path = join(cwd, 'shots/view.png');
  truncateSync(path, 4 * 1024 * 1024 + 1);
  await assert.rejects(readRender(cwd, 'shots/view.png', []), /4 MiB/);
  const webp = await new Bun.Image(png).webp().buffer();
  const missingPixels = Buffer.concat([png.subarray(0, 33), png.subarray(-12)]);
  for (const bytes of [webp, 'not a screenshot', png.subarray(0, -1), missingPixels]) {
    writeFileSync(path, bytes);
    await assert.rejects(readRender(cwd, 'shots/view.png', []));
  }
}));
