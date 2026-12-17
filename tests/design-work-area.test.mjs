import { expect, test } from 'bun:test';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { captureWorkArea, compareCompositions, compareWorkArea } from '../skills/human-interface-design/scripts/work-area-render.mjs';

const skill = fileURLToPath(new URL('../skills/human-interface-design/', import.meta.url));

function withCopy(run) {
  const project = mkdtempSync(join(tmpdir(), 'studio-work-area-'));
  const relative = 'designbook/examples/type-proof/experience';
  const entry = join(project, 'studio', relative, 'index.html');
  const style = join(dirname(entry), 'views.css');
  try {
    mkdirSync(dirname(entry), { recursive: true });
    copyFileSync(join(skill, relative, 'index.html'), entry);
    copyFileSync(join(skill, relative, 'views.css'), style);
    const check = () => Bun.spawnSync([process.execPath, join(skill, 'scripts/check-work-area.mjs'),
      'type-proof', project, 'views.css']);
    run({ entry, style, check });
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

test('a task can change the working document without replacing the inherited styles', () => {
  withCopy(({ entry, check }) => {
    const original = readFileSync(entry, 'utf8');
    writeFileSync(entry, original.replace('<title>Type Proof</title>', '<title>Exhibit label proofs</title>'));
    expect(check().exitCode).toBe(0);
  });
});

test('leaving an unused original stylesheet on disk does not count as adapting the view', () => {
  withCopy(({ entry, check }) => {
    const original = readFileSync(entry, 'utf8');
    writeFileSync(entry, original.replace('href="views.css"', 'href="views.css" disabled'));
    const result = check();
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain('no longer links');
  });
});

test('reusing the original CSS filename does not hide a rewritten stylesheet', () => {
  withCopy(({ style, check }) => {
    writeFileSync(style, '.tp-paper { background: hotpink; }');
    const result = check();
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain('differs from the installed original');
  });
});

function captureControls(regions, controls, devicePixelRatio = 1) {
  const nodes = controls.map(({ selector = '.control', ancestors = [], left = 10, top = 10, width = 100, workTop = 0, color, transparent, clipped }) => {
    const box = { left, right: left + width, top, bottom: top + 20, width, height: 20 };
    return {
      selector, color,
      checkVisibility: ({ opacityProperty }) => !opacityProperty || !transparent,
      boundingClientRect: box,
      intersectionRect: {
        width: clipped ? 0 : Math.max(0, Math.min(800, box.right) - Math.max(0, left)),
        height: Math.max(0, Math.min(600, box.bottom) - Math.max(0, top)),
      },
      parentElement: { closest: selector => ancestors.includes(selector) ? { getBoundingClientRect: () => ({left: 0, top: workTop}) } : null },
    };
  });
  return runInNewContext(`(${captureWorkArea})(regions)`, {
    regions: [regions].flat(),
    IntersectionObserver: class {
      entries = [];
      constructor(callback) {
        queueMicrotask(() => callback(this.entries, this));
      }
      observe(target) {
        this.entries.push({ target, boundingClientRect: target.boundingClientRect, intersectionRect: target.intersectionRect });
      }
      disconnect() {
        this.entries = [];
      }
    },
    document: {
      fonts: { ready: Promise.resolve() },
      querySelectorAll: selector => nodes.filter(node => node.selector === selector),
    },
    getComputedStyle: node => ({ getPropertyValue: property => property === 'color' ? node.color : '' }),
    innerWidth: 800,
    innerHeight: 600,
    devicePixelRatio,
  });
}

const controlSize = { selector: '.control', properties: ['box-width', 'box-height'] };
const inWorkArea = { ...controlSize, within: '#work' };

test('compositions match task roles across reordered selectors and measure placement from the viewport', async () => {
  const a = await captureControls([
    { role: 'proof', selector: '.paper', within: '.column' },
    { role: 'commit', selector: '.control', properties: ['color'] },
  ], [
    { selector: '.paper', ancestors: ['.column'], top: 100, workTop: 90 },
    { color: 'red' },
  ]);
  const b = await captureControls([
    { role: 'commit', selector: '.save', properties: ['color'] },
    { role: 'proof', selector: '.sheet', within: '.row' },
  ], [
    { selector: '.save', color: 'blue' },
    { selector: '.sheet', ancestors: ['.row'], top: 200, workTop: 190, width: 250 },
  ]);
  expect(compareCompositions(a, b)).toEqual([
    { role: 'proof', property: 'box-top', before: '100px', after: '200px' },
    { role: 'proof', property: 'box-width', before: '100px', after: '250px' },
    { role: 'commit', property: 'color', before: 'red', after: 'blue' },
  ]);
  expect(() => compareWorkArea(a, b)).toThrow('compareCompositions');
});

test('compositions reject unmatched, duplicate and missing roles, unequal metrics and mixed scales', async () => {
  const proof = { role: 'proof', selector: '.control' };
  const a = await captureControls(proof, [{}]);
  for (const other of [{ ...proof, role: 'action' }, controlSize]) {
    const b = await captureControls(other, [{}]);
    expect(() => compareCompositions(a, b)).toThrow('role');
  }
  const duplicates = await captureControls([proof, proof], [{}]);
  expect(() => compareCompositions(duplicates, duplicates)).toThrow('role');
  const fewer = await captureControls({ ...proof, properties: ['box-top'] }, [{}]);
  expect(() => compareCompositions(a, fewer)).toThrow('property');
  const scaled = await captureControls(proof, [{}], 2);
  expect(() => compareCompositions(a, scaled)).toThrow('viewport');
});

test('an offscreen match cannot stand in for a visible region even without a named ancestor', async () => {
  const proof = { role: 'proof', selector: '.control' };
  await expect(captureControls(proof, [{ top: 600 }])).rejects.toThrow('not visible');
  const a = await captureControls(proof, [{ left: -100 }, { left: 40 }]);
  const b = await captureControls(proof, [{ left: 40 }]);
  expect(compareCompositions(a, b)).toEqual([]);
});

test('transparent and fully clipped matches cannot mask a partially visible control', async () => {
  const hidden = [{ transparent: true, width: 180 }, { clipped: true, width: 160 }];
  const proof = { role: 'proof', selector: '.control' };
  const visible = { left: -70, width: 150 };
  const before = await captureControls(proof, [visible]);
  const after = await captureControls(proof, [...hidden, visible]);
  expect(compareCompositions(before, after)).toEqual([]);
  await expect(captureControls(controlSize, hidden)).rejects.toThrow('not visible');
  const retained = await captureControls(controlSize, [visible]);
  expect(compareWorkArea(retained, await captureControls(controlSize, [{ width: 150 }]))).toEqual([]);
});

test('a retained control cannot switch selectors even when its geometry matches', async () => {
  const before = await captureControls(controlSize, [{}]);
  const after = await captureControls({ ...controlSize, selector: '.other' }, [{ selector: '.other' }]);
  expect(() => compareWorkArea(before, after)).toThrow('same selector');
});

test('capture keeps the control in its named work area, not a visible match elsewhere', async () => {
  const before = await captureControls(inWorkArea, [
    { ancestors: ['#elsewhere'], width: 50 },
    { ancestors: ['.toolbar', '#work'] },
  ]);
  const sameWorkArea = await captureControls(inWorkArea, [{ ancestors: ['#work'] }]);
  expect(compareWorkArea(before, sameWorkArea)).toEqual([]);
});

test('a moved control cannot be replaced by an offscreen lookalike in the kept work area', async () => {
  const before = await captureControls(inWorkArea, [{ ancestors: ['#work'] }]);
  const moved = { ancestors: ['#elsewhere'] };
  await expect(captureControls(inWorkArea, [moved])).rejects.toThrow('within #work');
  await expect(captureControls(inWorkArea, [
    { ancestors: ['#work'], left: -1000 },
    moved,
  ])).rejects.toThrow('within #work');
  const after = await captureControls({ ...inWorkArea, within: '#elsewhere' }, [moved]);
  expect(() => compareWorkArea(before, after)).toThrow('within');
});

test('unscoped capture still compares rendered box geometry', async () => {
  const before = await captureControls(controlSize, [{ ancestors: [] }]);
  const after = await captureControls(controlSize, [{ ancestors: [], width: 100.126 }]);
  expect(compareWorkArea(before, after)).toEqual([
    { selector: '.control', property: 'box-width', before: '100px', after: '100.13px' },
  ]);
});

test('moving a work control inside its pane is visible even when its size and role stay the same', async () => {
  const keep = { ...inWorkArea, properties: ['box-top', 'box-left', 'box-height'] };
  const before = await captureControls(keep, [{ ancestors: ['#work'], top: 130, workTop: 100 }]);
  const sameLayout = await captureControls(keep, [{ ancestors: ['#work'], top: 170, workTop: 140 }]);
  expect(compareWorkArea(before, sameLayout)).toEqual([]);
  const newGapAboveControl = await captureControls(keep, [{ ancestors: ['#work'], left: 26, top: 210, workTop: 140 }]);
  expect(compareWorkArea(before, newGapAboveControl)).toEqual([
    { selector: '.control', property: 'box-top', before: '30px', after: '70px' },
    { selector: '.control', property: 'box-left', before: '10px', after: '26px' },
  ]);
});
