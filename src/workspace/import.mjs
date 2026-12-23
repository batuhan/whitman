const markdown = /\.(md|markdown)$/i;
const maxBytes = 1024 * 1024;
const visible = part => part.trim() && !part.startsWith('.') && !/^node_modules$/i.test(part) && !/[\\:\x00-\x1f]/.test(part);

// Turn the files of a folder input into notes. Files the Mac app would also
// leave out of its list are ignored. Markdown it could not open is reported.
export async function readFolder(files) {
  const name = files[0]?.webkitRelativePath.split('/')[0].trim() || 'Notes';
  const notes = [];
  const folders = new Map();
  const names = new Set();
  const skipped = [];
  for (const file of files) {
    const path = file.webkitRelativePath.split('/').slice(1).join('/').normalize();
    if (!markdown.test(path) || !path.split('/').every(visible)) continue;
    // The Space keeps one name per spelling, like a Mac disk.
    const key = path.toLowerCase();
    const parents = [];
    for (let end = path.indexOf('/'); end > 0; end = path.indexOf('/', end + 1)) parents.push(path.slice(0, end + 1));
    let text;
    try {
      if (file.size > maxBytes || path.length > 1024 || names.has(key) ||
          parents.some(folder => (folders.get(folder.toLowerCase()) ?? folder) !== folder)) throw new Error('Unsupported file.');
      text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer());
    } catch {
      skipped.push(path);
      continue;
    }
    names.add(key);
    notes.push({ path, text });
    for (const folder of parents) folders.set(folder.toLowerCase(), folder);
  }
  return { name, notes: [...[...folders.values()].sort().map(path => ({ path, text: '' })), ...notes], skipped };
}
