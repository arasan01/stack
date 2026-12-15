window.FileBayCollection = (() => {
  const entries = [];
  const created = new Date().toISOString();
  const folders = new Map();
  const encoder = new TextEncoder();
  function folder(name, parent = 'stack') {
    const id = `${parent}/${name}`;
    if (!folders.has(id)) {
      folders.set(id, { id, parent, name, kind: 'folder', size: 0, tags: [], created, modified: created });
    }
    return id;
  }
  entries.push({ id: 'stack', parent: 'home', name: 'stack', kind: 'folder', size: 0, tags: [], created, modified: created });
  const skills = folder('Skills');
  const setup = folder('Installation');
  const practices = folder('Best Practices');
  const examples = folder('Examples');
  const playbooks = folder('Playbooks');
  const docs = folder('Docs');
  const references = folder('References');
  for (const { path, title, description, source, modified } of window.stackDocs) {
    const parts = path.split('/');
    let name = parts.pop();
    let parent;
    if (!parts.length) parent = 'stack';
    else if (parts[0] === 'skills' && parts.length === 2 && name === 'SKILL.md') {
      parent = skills;
      name = `${title}.md`;
    } else if (parts[0] === 'docs') parent = parts.slice(1).reduce((id, part) => folder(part, id), docs);
    else if (parts[1] === 'arasan01-mode' && parts[2] === 'playbooks') parent = playbooks;
    else if (parts[1] === 'arasan01-help' && name.startsWith('setup-')) parent = setup;
    else if (name === 'principles.md') {
      parent = practices;
      name = `${parts[1]} principles.md`;
    } else if (['prompting.md', 'choose.md'].includes(name)) parent = practices;
    else if (['recipes.md', 'catalog.md'].includes(name)) parent = examples;
    else parent = parts.slice(1).reduce((id, part) => folder(part, id), references);
    entries.push({ id: path, parent, name, kind: 'text', tags: [], modified,
      documentPath: path, keywords: `${title} ${description} ${path}`, summary: description || title,
      text: source, size: encoder.encode(source).length });
  }
  function open(...paths) {
    window.parent.stackPending = paths;
    window.parent.location.hash = 'app=stack-editor';
  }
  return {
    name: 'arasan01/stack', entries: [...folders.values(), ...entries], open,
    folder: skills, secondFolder: 'stack', selected: 'skills/arasan01-help/SKILL.md',
    folders: [skills, setup, practices, examples, playbooks, docs, references],
    actions: [
      { name: 'Terminal', icon: 'downloads', run: () => { window.parent.location.hash = 'app=stack-terminal'; } },
      { name: 'README.md', icon: 'text', run: () => open('README.md') },
    ],
  };
})();
