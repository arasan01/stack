(() => {
  const main = document.querySelector('main');
  const rail = document.querySelector('#tabs');
  const empty = document.querySelector('#empty');
  const bar = document.querySelector('.breadcrumbs');
  const pathLabel = document.querySelector('#path');
  const example = document.querySelector('#example');
  const terminal = document.querySelector('#terminal');
  terminal.onclick = stack.terminal;
  const preview = document.querySelector('#preview');
  const source = document.querySelector('#source');
  const status = document.querySelector('#status');
  const tabs = new Map();
  let active;

  function showSource(enabled) {
    active.article.hidden = enabled;
    active.raw.hidden = !enabled;
    preview.setAttribute('aria-pressed', String(!enabled));
    source.setAttribute('aria-pressed', String(enabled));
  }

  function revealAnchor(tab) {
    if (!tab.anchor || tab !== active || !tab.loaded) return;
    const target = tab.article.querySelector(`#${CSS.escape(tab.anchor)}`);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    } else {
      status.textContent = `見出しが見つかりません: ${tab.anchor}`;
    }
    tab.anchor = '';
  }

  function select(tab) {
    if (active) {
      active.button.removeAttribute('aria-current');
      active.panel.hidden = true;
    }
    active = tab;
    status.textContent = '';
    empty.hidden = !!tab;
    bar.hidden = !tab;
    if (!tab) return;
    tab.panel.hidden = false;
    tab.button.setAttribute('aria-current', 'page');
    tab.item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    pathLabel.textContent = pathLabel.title = tab.path;
    example.hidden = tab.path !== 'skills/human-interface-design/SKILL.md';
    terminal.hidden = tab.path !== 'README.md' && !tab.path.includes('/references/setup-');
    preview.disabled = source.disabled = !tab.loaded;
    showSource(!tab.raw.hidden);
    revealAnchor(tab);
  }

  function close(tab) {
    const neighbor = tab.item.nextElementSibling || tab.item.previousElementSibling;
    tabs.delete(tab.path);
    tab.item.remove();
    tab.panel.remove();
    if (tab === active) select(tabs.get(neighbor?.dataset.path));
    if (active) active.button.focus();
    else stack.files();
  }

  function copyButton(element) {
    const copy = document.createElement('button');
    copy.textContent = 'コピー';
    copy.onclick = () => stack.copy(element.textContent, copy);
    return copy;
  }

  function addCopyButtons(article) {
    for (const block of article.querySelectorAll('pre')) {
      const code = block.querySelector('code');
      const language = code?.className.match(/language-([\w+-]+)/)?.[1];
      const toolbar = document.createElement('div');
      toolbar.className = 'code-tools';
      toolbar.textContent = language === 'text' ? '' : language || '';
      toolbar.append(copyButton(block));
      block.before(toolbar);
      if (language === 'text' || !language) block.classList.add('wrap');
    }
    for (const prompt of article.querySelectorAll('li > code, li > p > code')) {
      if (prompt.textContent.startsWith('/skill:') && prompt.textContent.includes(' ')) {
        prompt.after(copyButton(prompt));
      }
    }
  }

  async function load(tab) {
    tab.article.textContent = '読み込み中…';
    let doc;
    try {
      doc = await stack.load(tab.path);
    } catch {
      const retry = document.createElement('button');
      retry.textContent = '再読み込み';
      retry.onclick = () => load(tab);
      tab.article.replaceChildren('ファイルを読み込めませんでした。', retry);
      return;
    }
    if (!tab.panel.isConnected) return;
    tab.article.innerHTML = doc.html;
    addCopyButtons(tab.article);
    tab.raw.textContent = doc.source;
    tab.loaded = true;
    if (tab === active) {
      preview.disabled = source.disabled = false;
      revealAnchor(tab);
    }
  }

  function create(path) {
    const item = document.querySelector('#tab').content.firstElementChild.cloneNode(true);
    const button = item.querySelector('.tab-select');
    const panel = document.createElement('section');
    const article = document.createElement('article');
    const raw = document.createElement('pre');
    const tab = { path, item, button, panel, article, raw, loaded: false, anchor: '' };
    item.dataset.path = path;
    button.title = path;
    button.querySelector('span').textContent = path.endsWith('/SKILL.md')
      ? path.split('/').at(-2) : path.split('/').at(-1);
    button.onclick = () => select(tab);
    const dismiss = item.querySelector('.close');
    dismiss.setAttribute('aria-label', `${path} を閉じる`);
    dismiss.onclick = () => close(tab);
    rail.append(item);
    panel.setAttribute('aria-label', path);
    raw.className = 'raw';
    raw.hidden = true;
    article.tabIndex = raw.tabIndex = 0;
    panel.append(article, raw);
    main.append(panel);
    tabs.set(path, tab);
    load(tab);
    return tab;
  }

  main.addEventListener('click', event => {
    const link = event.target.closest('a[data-doc], a[data-app], a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    if (link.dataset.app) stack.launch(link.dataset.app);
    else stack.open(link.dataset.doc || active.path, decodeURIComponent(link.hash.slice(1)));
  });
  document.querySelector('#files').onclick = empty.onclick = () => stack.files();
  example.onclick = () => stack.launch('image-light');
  preview.onclick = () => showSource(false);
  source.onclick = () => showSource(true);
  stack.onOpen((path, anchor = '') => {
    const tab = tabs.get(path) || create(path);
    tab.anchor = anchor;
    if (anchor) tab.raw.hidden = true;
    select(tab);
  });
})();
