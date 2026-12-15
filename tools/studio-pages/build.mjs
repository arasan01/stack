import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const destination = process.argv[2];
const hid = 'skills/human-interface-design';
mkdirSync(destination, { recursive: true });
const target = join(destination, 'studio');
if (existsSync(target) && !existsSync(join(target, '.stack-pages'))) throw new Error(`Not a Pages build: ${target}`);
const work = mkdtempSync(join(destination, '.build-'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
execFileSync('node', [`${hid}/scripts/studio-add.mjs`, 'interface-studio', work], { stdio: 'inherit' });
const root = join(work, 'studio');
const examples = join(root, 'designbook/examples');
const output = join(examples, 'stack');
mkdirSync(output, { recursive: true });
for (const file of new Bun.Glob('*.{html,css,js}').scanSync(import.meta.dir)) {
  copyFileSync(join(import.meta.dir, file), join(output, file));
}

const apps = [
  ['editor', 'Code Editor', 'project-workspace', 'Markdown · ドキュメント'],
  ['terminal', 'Terminal', 'editor-workspace', 'インストール・セットアップ'],
];
const entries = apps.map(([id, name, icon, label]) => `
  <a class="card entry" href="#app=stack-${id}" data-entry="stack/${id}.html" data-icon="${icon}" data-pinned
     data-category="Navigate and operate" data-keywords="stack ${id}">
    <span class="caption"><strong>${name}</strong><small>${label}</small></span><span class="arrow" aria-hidden="true"></span>
  </a>`).join('');
const launcher = join(examples, 'index.html');
const original = readFileSync(launcher, 'utf8');
const studies = new Map(Array.from(original.matchAll(/href="#app=([\w-]+)"\s+data-entry="([^"]+)"/g),
  ([, id, path]) => [`${hid}/designbook/examples/${path}`, id]));
const studyIds = new Set(studies.values());
const page = new HTMLRewriter()
  .on('.deck', { element(el) { el.prepend(entries, { html: true }); } })
  .on('a[href="#app=file-bay"]', { element(el) { el.setAttribute('data-pinned', ''); } })
  .on('a[href="#app=editor-workspace"] strong', { element(el) { el.setInnerContent('Code Editor Demo'); } })
  .transform(original);
if (!page.includes('href="#app=stack-editor"') || !studies.has(`${hid}/designbook/examples/file-bay/full-app/index.html`)) {
  throw new Error('Missing Studio launcher entries');
}
const finder = join(examples, 'file-bay/full-app/index.html');
const finderPage = new HTMLRewriter().on('script[src="app.js"]', { element(el) {
  el.before('<script src="../../stack/catalog.js"></script><script src="../../stack/files.js"></script>', { html: true });
} }).transform(readFileSync(finder, 'utf8'));
if (!finderPage.includes('../../stack/files.js')) throw new Error('Missing File Bay entry point');
writeFileSync(finder, finderPage);
writeFileSync(launcher, page);
writeFileSync(join(root, 'index.html'), `<!doctype html>
<html lang="ja"><meta charset="utf-8"><title>arasan01/stack</title>
<script>location.replace('designbook/examples/' + location.search + (location.hash || '#app=file-bay'))</script>
<a href="designbook/examples/#app=file-bay">arasan01/stack を開く</a></html>`);

const repo = 'https://github.com/arasan01/stack/blob/main/';
const paths = new Set(['README.md', ...Array.from(new Bun.Glob('{skills,docs}/**/*.md').scanSync('.')).sort()]);
function preview(path, body) {
  const ids = new Set();
  const html = Bun.markdown.html(body, { noHtmlBlocks: true, noHtmlSpans: true })
    .replace(/<h([1-6])>(.*?)<\/h\1>/gs, (_, level, content) => {
      const base = content.replace(/<[^>]*>|&\w+;/g, '').toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').replaceAll(' ', '-');
      let id = base;
      for (let n = 1; ids.has(id); n++) id = `${base}-${n}`;
      ids.add(id);
      return `<h${level} id="${id}">${content}</h${level}>`;
    });
  return new HTMLRewriter().on('a, img', { element(el) {
    const image = el.tagName === 'img';
    const attr = image ? 'src' : 'href';
    const url = URL.parse(el.getAttribute(attr), repo + path);
    if (!url || !['https:', 'http:'].includes(url.protocol)) {
      el.removeAttribute(attr);
      return;
    }
    const file = url.href.startsWith(repo) ? decodeURIComponent(url.pathname.slice(new URL(repo).pathname.length)) : '';
    if (image) {
      if (file) el.setAttribute('src', `https://raw.githubusercontent.com/arasan01/stack/main/${file}`);
      else el.replace(el.getAttribute('alt') || '');
      return;
    }
    el.setAttribute('href', url.href);
    const isLauncher = file === `${hid}/designbook/examples/index.html`;
    const app = isLauncher ? url.hash.match(/^#app=([\w-]+)$/)?.[1] : studies.get(file);
    if (paths.has(file)) el.setAttribute('data-doc', file);
    else if (isLauncher && !url.hash) el.setAttribute('data-app', 'launcher');
    else if (studyIds.has(app)) el.setAttribute('data-app', app);
    else {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  } }).transform(html);
}

const docs = [];
for (const path of paths) {
  const source = readFileSync(path, 'utf8');
  const header = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const meta = header ? Bun.YAML.parse(header[1]) : {};
  const body = source.slice(header?.[0].length ?? 0);
  const title = meta.name || body.match(/^#{1,6} +(.+)$/m)?.[1] || basename(path);
  const modified = new Date(Bun.file(path).lastModified).toISOString();
  docs.push({ path, title, description: meta.description || '', modified, source });
  const file = join(output, 'content', `${path}.json`);
  await Bun.write(file, JSON.stringify({ source, html: preview(path, body) }));
}
writeFileSync(join(output, 'catalog.js'), `window.stackDocs = ${JSON.stringify(docs)};`);
writeFileSync(join(root, '.stack-pages'), 'arasan01/stack\n');
rmSync(target, { recursive: true, force: true });
renameSync(root, target);
console.log(`Generated ${docs.length} documents for Interface Studio`);
