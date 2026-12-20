import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { assertIsolated, withCheckout } from '../omp/rails/isolation.js';

async function fixture(body) {
  const cwd = mkdtempSync(join(tmpdir(), 'drive isolation-'));
  const controller = new AbortController();
  const ovnfs = (...args) => JSON.parse(execFileSync('ovnfs', [...args, '--json'], { cwd }));
  try {
    execFileSync('git', ['init', '-q'], { cwd });
    await body({ cwd, signal: controller.signal }, controller, ovnfs);
    assert.deepEqual(ovnfs('ls', '.').checkouts, []);
  } finally {
    rmSync(cwd, { force: true, recursive: true });
  }
}

test('collection sees dirty and untracked inputs but discards its edits and scripts', () => fixture(async env => {
  const { cwd } = env;
  writeFileSync(join(cwd, 'tracked'), 'staged');
  execFileSync('git', ['add', 'tracked'], { cwd });
  writeFileSync(join(cwd, 'tracked'), 'dirty');
  writeFileSync(join(cwd, 'untracked'), 'local');
  const result = await withCheckout(env, async path => {
    assert.equal(readFileSync(join(path, 'tracked'), 'utf8'), 'dirty');
    writeFileSync(join(path, 'tracked'), 'overwritten');
    writeFileSync(join(path, 'probe.js'), '');
    return readFileSync(join(path, 'untracked'), 'utf8');
  });
  assert.equal(result, 'local');
  assert.equal(readFileSync(join(cwd, 'tracked'), 'utf8'), 'dirty');
  assert.equal(existsSync(join(cwd, 'probe.js')), false);
}));

test('a failing collector releases its checkout and propagates the error', () => fixture(async env => {
  await assert.rejects(withCheckout(env, async () => { throw new Error('collector failed'); }), /collector failed/);
}));

test('abort racing checkout creation skips collection and awaits cleanup', () => fixture(async (env, controller) => {
  const pending = withCheckout(env, () => assert.fail('ran after abort'));
  controller.abort(new Error('stopped'));
  await assert.rejects(pending, /stopped/);
}));

test('abort during collection discards the result and checkout', () => fixture(async (env, controller) => {
  await assert.rejects(withCheckout(env, () => controller.abort(new Error('stopped'))), /stopped/);
}));

test('cleanup reports an ownership conflict without removing a replacement', () => fixture(async (env, _, ovnfs) => {
  let replacement;
  let original;
  try {
    await assert.rejects(withCheckout(env, path => {
      original = ovnfs('ls', '.').checkouts.find(item => item.name === basename(path));
      ovnfs('rm', original.name, '--if-id', original.id);
      replacement = ovnfs('new', '--name', original.name).checkout;
    }), error => error.message.includes(original.name) && error.message.includes(original.id));
    assert.equal(ovnfs('ls', '.').checkouts[0].id, replacement.id);
  } finally {
    if (replacement) ovnfs('rm', replacement.name, '--if-id', replacement.id);
  }
}));

test('execution rejects absent, relative, overlapping, or aliased working directories', () => fixture(async ({ cwd }) => {
  const alias = join(cwd, 'alias');
  symlinkSync(cwd, alias);
  for (const path of [undefined, '.', cwd, dirname(cwd), join(cwd, '.git'), alias]) {
    await assert.rejects(assertIsolated(cwd, path), /isolated checkout/);
  }
}));
