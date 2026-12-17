import { randomInt } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [out, first, second, ...extra] = process.argv.slice(2);
if (!second || extra.length) {
  console.error('Usage: node pair-review.mjs NEW_FOLDER FIRST_STILLS SECOND_STILLS');
  process.exit(2);
}

function frames(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(png|webp|jpe?g)$/i.test(entry.name))
    .map(entry => entry.name).sort();
}

const states = frames(first);
const other = frames(second);
if (!states.length || states.length !== other.length || states.some((s, i) => s !== other[i])) {
  console.error('Supply the same nonempty set of named captures on both sides.');
  process.exit(1);
}

const sources = [first, second];
if (randomInt(2)) sources.reverse();
mkdirSync(out);
for (const order of ['a', 'b']) {
  const folder = join(out, order);
  mkdirSync(folder);
  for (const [i, state] of states.entries()) {
    const suffix = state.slice(state.lastIndexOf('.')).toLowerCase();
    for (const [side, source] of sources.entries()) {
      copyFileSync(join(source, state), join(folder, `${String(i + 1).padStart(2, '0')}-${side + 1}${suffix}`));
    }
  }
  sources.reverse();
}
console.log(JSON.stringify({ a: sources, b: sources.toReversed(), states }));
