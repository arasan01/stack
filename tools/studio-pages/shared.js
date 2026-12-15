const stack = (() => {
  const params = new URLSearchParams(location.search);
  const id = `stack-${location.pathname.split('/').pop().split('.')[0]}`;
  const instance = params.get('instance');
  const launch = app => { parent.location.hash = app === 'launcher' ? '' : `app=${app}`; };
  let openDocument;
  document.documentElement.dataset.appearance = params.get('appearance');
  window.addEventListener('message', ({ source, origin, data }) => {
    if (source !== parent || origin !== location.origin) return;
    if (data.type === 'studio:appearance') document.documentElement.dataset.appearance = data.appearance;
    if (data.type !== 'studio:state' || !data.active || data.instance !== instance) return;
    if (openDocument && parent.stackPending) {
      const paths = parent.stackPending;
      delete parent.stackPending;
      for (const path of paths) openDocument(path);
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    parent.postMessage({ type: 'studio:ready', id, instance }, location.origin);
  });
  return {
    launch,
    files: () => launch('file-bay'),
    terminal: () => launch('stack-terminal'),
    open(path, anchor = '') {
      if (openDocument) return openDocument(path, anchor);
      parent.stackPending = [path];
      launch('stack-editor');
    },
    onOpen(handler) {
      openDocument = handler;
      if (!parent.stackPending) handler('README.md');
    },
    async load(path) {
      const response = await fetch(`content/${path}.json`);
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return response.json();
    },
    async copy(text, button) {
      const label = button.textContent;
      button.disabled = true;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'コピー済み';
      } catch {
        button.textContent = 'コピーできません';
      }
      setTimeout(() => { button.textContent = label; button.disabled = false; }, 1800);
    },
  };
})();
