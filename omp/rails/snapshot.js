import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, createReadStream } from 'node:fs';
import { lstat, open, readlink, realpath } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep, win32 } from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

async function git(cwd, ...args) {
  const { stdout } = await execute('git', ['--no-optional-locks', ...args], {
    cwd, encoding: 'buffer', maxBuffer: 128 * 1024 * 1024,
  });
  return decoder.decode(stdout);
}

async function digest(file, algorithm) {
  const stat = await lstat(file);
  const hash = createHash(algorithm);
  if (stat.isSymbolicLink()) {
    const target = await readlink(file, { encoding: 'buffer' });
    hash.update(`blob ${target.length}\0`).update(target);
    return `120000 ${hash.digest('hex')}`;
  }
  if (!stat.isFile()) throw new Error(`Cannot snapshot non-file: ${file}`);
  // Match the index's blob ID so staging the same bytes doesn't invalidate a review.
  hash.update(`blob ${stat.size}\0`);
  for await (const chunk of createReadStream(file, { flags: constants.O_RDONLY | constants.O_NOFOLLOW })) {
    hash.update(chunk);
  }
  return `${stat.mode & 0o100 ? '100755' : '100644'} ${hash.digest('hex')}`;
}

async function canonicalFolder(path) {
  try {
    return await realpath(path);
  } catch (error) {
    if (error.code !== 'ENOENT' || dirname(path) === path) throw error;
    return join(await canonicalFolder(dirname(path)), basename(path));
  }
}

function contains(parent, child) {
  const path = relative(parent, child);
  return !isAbsolute(path) && path !== '..' && !path.startsWith(`..${sep}`);
}

export async function checkWorkspace(cwd, restrictedFolders) {
  if (!Array.isArray(restrictedFolders)) throw new Error('Cannot determine tools.restrictedFolders');
  const workspace = await realpath(cwd);
  for (const entry of restrictedFolders) {
    const folder = entry.trim();
    if (!folder) continue;
    const expanded = folder.replace(/^~([/\\])?/, (_, slash) => homedir() + (slash ?? sep));
    const restricted = await canonicalFolder(resolve(cwd, expanded));
    if (contains(workspace, restricted) || contains(restricted, workspace)) {
      throw new Error('Cannot snapshot a workspace overlapping a restricted folder');
    }
  }
  return workspace;
}

export async function withEvidenceFile(workspace, path, read) {
  if (typeof path !== 'string' || !path.trim() || win32.isAbsolute(path) ||
      /[:\0]/.test(path) || path.split(/[\\/]/).includes('..')) {
    throw new Error('Evidence must be a workspace-relative file path without traversal');
  }
  const file = join(workspace, path);
  const before = await lstat(file);
  if (!before.isFile() || await realpath(file) !== file) {
    throw new Error('Evidence must be a regular file without symbolic links');
  }
  const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.dev !== before.dev || stat.ino !== before.ino ||
        (process.platform === 'linux' && await realpath(`/proc/self/fd/${handle.fd}`) !== file)) {
      throw new Error('Evidence file changed before it could be opened');
    }
    return await read(handle, stat);
  } finally {
    await handle.close();
  }
}

export async function sourceDigest(cwd, path, restrictedFolders) {
  const workspace = await checkWorkspace(cwd, restrictedFolders);
  return withEvidenceFile(workspace, path, async handle => {
    const hash = createHash('sha256');
    for await (const chunk of handle.createReadStream({ autoClose: false })) hash.update(chunk);
    return hash.digest('hex');
  });
}

export async function snapshot(cwd, restrictedFolders, include) {
  const workspace = await checkWorkspace(cwd, restrictedFolders);
  const root = (await git(cwd, 'rev-parse', '--show-toplevel')).slice(0, -1);
  if (relative(workspace, root)) throw new Error('Drive requires the session cwd to be the Git root');
  const [index, changes, others, format] = await Promise.all([
    git(root, 'ls-files', '--stage', '-z'),
    git(root, '-c', 'core.fileMode=true', 'diff-files', '--name-status', '--no-renames', '--ignore-submodules=none', '-z'),
    git(root, 'ls-files', '--others', '--exclude-standard', '-z'),
    git(root, 'rev-parse', '--show-object-format'),
  ]);
  const tree = new Map();
  const dirty = new Set();
  for (const record of index.split('\0')) {
    if (!record) continue;
    const tab = record.indexOf('\t');
    const path = record.slice(tab + 1);
    if (include && !include(path)) continue;
    if (record[tab - 1] === '0') tree.set(path, record.slice(0, tab - 2));
    else dirty.add(path);
  }
  const records = changes.split('\0');
  for (let i = 0; i < records.length - 1; i += 2) {
    const path = records[i + 1];
    if (include && !include(path)) continue;
    if (records[i] === 'D') {
      tree.delete(path);
      dirty.delete(path);
    } else dirty.add(path);
  }
  for (const path of others.split('\0')) {
    if (path && (!include || include(path))) dirty.add(path);
  }
  const algorithm = format.trim();
  for (const path of dirty) tree.set(path, await digest(join(root, path), algorithm));
  return tree;
}

export function changedPaths(before, after) {
  const paths = [];
  for (const [path, digest] of before) {
    if (after.get(path) !== digest) paths.push(path);
  }
  for (const path of after.keys()) {
    if (!before.has(path)) paths.push(path);
  }
  return paths.sort();
}
