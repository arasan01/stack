import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  chmodSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { changedPaths, snapshot, sourceDigest } from '../omp/rails/snapshot.js';

async function fixture(body) {
  const root = mkdtempSync(join(tmpdir(), 'stack-snapshot-'));
  const file = (name) => join(root, name);
  const git = (...args) => execFileSync('git', args, {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    git('init', '-b', 'main');
    git('config', 'user.name', 'Fixture');
    git('config', 'user.email', 'fixture@example.invalid');
    git('config', 'commit.gpgSign', 'false');
    git('config', 'core.excludesFile', '/dev/null');
    await body(root, file, git);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('detects further edits to dirty and untracked files without refreshing the index', () => fixture(async (root, file, git) => {
  mkdirSync(file('nested'));
  writeFileSync(file('.gitignore'), 'private/\n');
  writeFileSync(file('tracked'), 'base');
  git('add', '.');
  writeFileSync(file('tracked'), 'first');
  writeFileSync(file('nested/line\nwith\ttab'), 'first');
  writeFileSync(file('untouched'), 'unrelated');
  mkdirSync(file('private'));
  writeFileSync(file('private/key'), 'ignored');
  const index = readFileSync(file('.git/index'));
  const before = await snapshot(root, []);
  assert.deepEqual([...before.keys()].sort(), ['.gitignore', 'nested/line\nwith\ttab', 'tracked', 'untouched']);
  writeFileSync(file('tracked'), 'other');
  writeFileSync(file('nested/line\nwith\ttab'), 'other');
  writeFileSync(file('private/key'), 'changed');
  const after = await snapshot(root, []);
  assert.deepEqual(changedPaths(before, after), ['nested/line\nwith\ttab', 'tracked']);
  assert.deepEqual(readFileSync(file('.git/index')), index);
  git('add', '.');
  assert.deepEqual(changedPaths(after, await snapshot(root, [])), []);
}));

test('fingerprints only the requested ignored source, including bytes beyond the render limit', () => fixture(async (root, file) => {
  mkdirSync(file('cache'));
  writeFileSync(file('.gitignore'), 'cache/\n');
  const path = 'cache/measurement';
  const bytes = Buffer.alloc(4 * 1024 * 1024 + 1);
  writeFileSync(file(path), bytes);
  const tree = await snapshot(root, []);
  assert.equal(tree.has(path), false);
  const before = await sourceDigest(root, path, []);
  writeFileSync(file('cache/other'), 'unrelated');
  assert.equal(await sourceDigest(root, path, []), before);
  bytes[bytes.length - 1]++;
  writeFileSync(file(path), bytes);
  assert.deepEqual(changedPaths(tree, await snapshot(root, [])), []);
  assert.notEqual(await sourceDigest(root, path, []), before);
  await assert.rejects(sourceDigest(root, path, ['cache']), /restricted folder/);
  await assert.rejects(sourceDigest(root, '../measurement', []), /traversal/);
  rmSync(file(path));
  await assert.rejects(sourceDigest(root, path, []), { code: 'ENOENT' });
  symlinkSync('other', file(path));
  await assert.rejects(sourceDigest(root, path, []), /symbolic links/);
}));

test('compares actual paths across deletions, renames, additions and commits', () => fixture(async (root, file, git) => {
  writeFileSync(file('old'), 'rename');
  writeFileSync(file('gone'), 'delete');
  writeFileSync(file('tracked'), 'base');
  git('add', '.');
  git('commit', '-m', 'base');
  writeFileSync(file('temporary'), 'untracked');
  const before = await snapshot(root, []);
  rmSync(file('temporary'));
  rmSync(file('gone'));
  renameSync(file('old'), file('new'));
  writeFileSync(file('added'), 'created');
  writeFileSync(file('tracked'), 'modified');
  const expected = ['added', 'gone', 'new', 'old', 'temporary', 'tracked'];
  const edited = await snapshot(root, []);
  assert.deepEqual(changedPaths(before, edited), expected);
  git('add', '-A');
  git('commit', '-m', 'changes');
  const committed = await snapshot(root, []);
  assert.deepEqual(changedPaths(before, committed), expected);
  assert.deepEqual(changedPaths(edited, committed), []);
}));

test('verification ignores new build files but detects changes to every original input', () => fixture(async (root, file, git) => {
  writeFileSync(file('tracked'), 'original');
  git('add', 'tracked');
  writeFileSync(file('local'), 'untracked');
  writeFileSync(file('renamed'), 'move me');
  const targets = await snapshot(root, []);
  writeFileSync(file('output'), 'generated');
  writeFileSync(file('probe'), 'helper');
  git('add', 'output');
  const include = path => targets.has(path);
  assert.deepEqual(await snapshot(root, [], include), targets);
  rmSync(file('tracked'));
  renameSync(file('renamed'), file('moved'));
  rmSync(file('local'));
  symlinkSync('probe', file('local'));
  assert.deepEqual(changedPaths(targets, await snapshot(root, [], include)), ['local', 'renamed', 'tracked']);
}));

test('tracks Git executable bits and link targets, not the files behind links', () => fixture(async (root, file, git) => {
  writeFileSync(file('script'), 'run');
  chmodSync(file('script'), 0o644);
  symlinkSync('missing', file('alias'));
  git('add', '.');
  const before = await snapshot(root, []);
  chmodSync(file('script'), 0o755);
  rmSync(file('alias'));
  symlinkSync('another-missing', file('alias'));
  const after = await snapshot(root, []);
  assert.deepEqual(changedPaths(before, after), ['alias', 'script']);
  git('add', '.');
  assert.deepEqual(changedPaths(after, await snapshot(root, [])), []);
}));

test('Drive only snapshots the session root with a known access policy', () => fixture(async (root, file) => {
  mkdirSync(file('nested'));
  writeFileSync(file('sibling'), 'outside the session');
  await assert.rejects(snapshot(file('nested'), []), /Git root/);
  await assert.rejects(snapshot(root, undefined), /restrictedFolders/);
  assert.deepEqual([...(await snapshot(root, [])).keys()], ['sibling']);
}));

test('refuses overlapping restrictions before Git can inspect the workspace', () => fixture(async (root, file) => {
  mkdirSync(file('private'));
  writeFileSync(file('private/key'), 'untracked');
  writeFileSync(file('.git/config'), 'invalid git config\n');
  const homeRelative = `~/${relative(homedir(), root)}`;
  for (const folder of [' private ', root, '..', homeRelative, file('private/key'), '.git']) {
    await assert.rejects(snapshot(root, [folder]), /restricted folder/i);
  }
}));

test('resolves restricted aliases through missing children without matching sibling prefixes', () => fixture(async (root) => {
  const alias = `${root}-alias`;
  symlinkSync(root, alias, 'dir');
  try {
    await assert.rejects(snapshot(root, [join(alias, 'missing')]), /restricted folder/i);
    assert.deepEqual(await snapshot(root, [`${root}-other`]), new Map());
  } finally {
    rmSync(alias);
  }
}));

test('rejects unavailable repositories rather than reporting no changes', () => fixture(async (root, file, git) => {
  assert.deepEqual(await snapshot(root, []), new Map());
  git('init', '--bare', 'bare');
  await assert.rejects(snapshot(file('bare'), []));
}));
