document.querySelector('#files').onclick = stack.files;
for (const [host, title, prefix] of [
  ['omp', 'Oh My Pi', 'omp plugin marketplace add '],
  ['opencode', 'OpenCode v2', 'opencode plugin add '],
  ['chatgpt', 'ChatGPT Work / Codex への依頼文', '現在のワークスペース'],
]) {
  const path = `skills/arasan01-help/references/setup-${host}.md`;
  const section = document.querySelector('template').content.firstElementChild.cloneNode(true);
  section.querySelector('h2').textContent = title;
  section.querySelector('.guide').onclick = () => stack.open(path);
  const copy = section.querySelector('.copy');
  const pre = section.querySelector('pre');
  copy.disabled = true;
  pre.textContent = '読み込み中…';
  document.querySelector('#commands').append(section);
  stack.load(host === 'chatgpt' ? 'README.md' : path).then(({ html }) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const code = [...doc.querySelectorAll('pre code')].find(node => node.textContent.startsWith(prefix));
    if (!code) throw new Error(`No installation block for ${host}`);
    pre.textContent = code.textContent.trimEnd();
    copy.disabled = false;
    copy.onclick = () => stack.copy(pre.textContent, copy);
  }).catch(() => {
    pre.textContent = '読み込めませんでした。「手順を読む」から確認してください。';
  });
}
