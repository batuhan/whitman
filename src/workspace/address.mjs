// The web address of a note in a Space: /notes/research/ferry-timetable.
const slug = text => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}_]+/gu, '-').replace(/^-+|-+$/g, '');
const noteSlug = path => path.replace(/\.(md|markdown)$/i, '').split('/').map(slug).join('/');
// WordPress or the host may answer these before the app does.
const reserved = /^(wp-.*|spacepress-.*|feed|page|search|author|category|tag|comments|embed|login|admin|dashboard|sitemap.*|robots|favicon)$/;

function workspaceSlug(folders, folder) {
  const name = slug(folder.root);
  const plain = name && !reserved.test(name) && !/-\d+$/.test(name) &&
    !folders.some(other => other.id !== folder.id && slug(other.root) === name);
  return plain ? name : (name || 'workspace') + '-' + folder.id;
}

export function addressOf(folders, id, files = [], path) {
  const folder = folders.find(item => item.id === id);
  if (!folder) return '/';
  const base = '/' + encodeURIComponent(workspaceSlug(folders, folder));
  if (!path) return base;
  const name = noteSlug(path);
  // Two notes can share a readable address, and a name can be all punctuation.
  if (name.split('/').some(part => !part) || files.some(file => file !== path && noteSlug(file) === name)) {
    return base + '?note=' + encodeURIComponent(path);
  }
  return base + '/' + name.split('/').map(encodeURIComponent).join('/');
}

function parts({ pathname }) {
  try { return pathname.split('/').filter(Boolean).map(decodeURIComponent); } catch { return []; }
}

export function findWorkspace(folders, location) {
  const [name] = parts(location);
  return folders.find(folder => workspaceSlug(folders, folder) === name) ??
    // An older address keeps working after another workspace takes the same name.
    folders.find(folder => name?.endsWith('-' + folder.id)) ?? folders.find(folder => slug(folder.root) === name);
}

// undefined when the address names no note, null when that note isn't there.
export function findNote(files, location) {
  const exact = new URLSearchParams(location.search).get('note');
  if (exact) return files.find(file => file === exact) ?? null;
  const name = parts(location).slice(1).join('/');
  if (!name) return undefined;
  return files.find(file => noteSlug(file) === name.toLowerCase()) ?? null;
}

// Open the note an address names, keeping the tabs from the last visit.
export function sessionAt(session, note) {
  if (!note) return session;
  const paths = session?.paths ?? [];
  return { sidebar: true, ...session, paths: paths.includes(note) ? paths : [...paths, note], active: note };
}
