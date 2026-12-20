import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { realpath, stat } from 'node:fs/promises';
import { basename, isAbsolute, relative, sep } from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);

async function createCheckout(cwd, name) {
  // Let creation finish even on abort: cleanup needs the instance ID from its reply.
  const { stdout } = await execute('ovnfs', ['new', '--name', name, '--json'], { cwd });
  let checkout;
  try {
    checkout = JSON.parse(stdout)?.checkout;
  } catch (cause) {
    throw new Error(`Invalid ovnfs reply; inspect checkout ${name}`, { cause });
  }
  if (checkout?.name !== name || typeof checkout.id !== 'string' || !checkout.id.trim()) {
    throw new Error(`Cannot identify ovnfs checkout ${name}; inspect it before removing it`);
  }
  return checkout;
}

function outside(root, path) {
  const rel = relative(root, path);
  return rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel);
}

export async function assertIsolated(cwd, path) {
  const root = await realpath(cwd);
  if (typeof path !== 'string' || !isAbsolute(path) || await realpath(path) !== path
    || !outside(root, path) || !outside(path, root) || !(await stat(path)).isDirectory()) {
    throw new Error(`Expected an isolated checkout outside ${root}, got ${path}`);
  }
  return root;
}

export async function withCheckout({ cwd, signal }, use) {
  signal.throwIfAborted();
  const name = `drive-${randomUUID()}`;
  const { id, path, source } = await createCheckout(cwd, name);
  try {
    signal.throwIfAborted();
    const root = await assertIsolated(cwd, path);
    if (source !== root || basename(path) !== name) {
      throw new Error(`Invalid ovnfs checkout ${name} for ${root}: ${path}`);
    }
    signal.throwIfAborted();
    const result = await use(path);
    signal.throwIfAborted();
    return result;
  } finally {
    await execute('ovnfs', ['rm', name, '--if-id', id]);
  }
}
