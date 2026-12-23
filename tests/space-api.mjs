import assert from 'node:assert/strict';
import { createClient } from '../sp/_generated/client/client.js';
import { whenFree } from '../src/workspace/retry.mjs';
import { createUser, signIn, url } from './space-users.mjs';

const [one, two] = await Promise.all(['ada', 'walt'].map(async name => {
  const { username, password } = await createUser(name);
  return (await signIn(username, password)).actions;
}));
const refuses = (promise, status) => assert.rejects(promise, error => {
  assert.equal(error.status, status, error.message);
  return true;
});

const library = await one.openLibrary({});
const workspace = library.main;
assert.deepEqual(library.workspaces.map(item => item.name), ['Notes']);
assert.equal((await one.openLibrary({})).workspaces.length, 1);
const listing = async () => {
  const { notes, folders } = await one.listNotes({ workspace });
  return { notes: notes.map(note => note.path).sort(), folders: folders.sort() };
};
assert.deepEqual(await listing(), { notes: ['Welcome.md'], folders: [] });
console.log('PASS the first visit creates one workspace');

const guest = createClient({ url: url + '/wp-json', wordpress: false }).actions;
await refuses(guest.openLibrary({}), 401);
await refuses(guest.listNotes({ workspace }), 401);
const { revision: secret } = await one.readNote({ workspace, path: 'Welcome.md' });
await two.openLibrary({});
await Promise.all([
  two.listNotes({ workspace }), two.workspaceVersion({ workspace }), two.listTrash({ workspace }),
  two.readNote({ workspace, path: 'Welcome.md' }),
  two.saveNote({ workspace, path: 'Welcome.md', revision: secret, text: 'Taken' }),
  two.createNote({ workspace, path: 'Taken.md' }), two.openDailyNote({ workspace, path: 'Taken.md' }),
  two.moveNote({ workspace, path: 'Welcome.md', target: 'Taken.md', revision: secret }),
  two.trashNote({ workspace, path: 'Welcome.md', revision: secret }),
  two.importNotes({ workspace, notes: [{ path: 'Taken.md', text: '' }] }),
  two.setMainWorkspace({ workspace }), two.deleteWorkspace({ workspace }),
  two.rememberSession({ workspace, session: { paths: [], sidebar: true } }),
].map(attempt => refuses(attempt, 404)));
for (const kind of ['workspaces', 'items', 'preferences']) {
  const res = await fetch(url + '/wp-json/spacepress/v1/' + kind);
  assert.ok([401, 403, 404].includes(res.status), kind + ' answered ' + res.status);
}
assert.deepEqual(await listing(), { notes: ['Welcome.md'], folders: [] });
console.log('PASS notes are closed to visitors and to other accounts');

const text = '\uFEFF---\r\ntitle: Ferry ⛴\r\n---\r\n\r\n\\*literal\\* "quotes" & <b>html</b>\t\r\n\r\n';
await one.createNote({ workspace, path: 'Ferry.md', text });
const first = await one.readNote({ workspace, path: 'Ferry.md' });
assert.equal(first.text, text);
let revision = first.revision;
let second;
// Repeat it: a stale read in the server's transaction would only lose some of these.
for (let round = 0; round < 10; round++) {
  const attempts = await Promise.allSettled(Array.from({ length: 6 }, (_, i) =>
    one.saveNote({ workspace, path: 'Ferry.md', revision, text: 'Draft ' + round + '.' + i })));
  const saved = attempts.findIndex(result => result.status === 'fulfilled');
  assert.equal(attempts.filter(result => result.status === 'fulfilled').length, 1);
  assert.ok(attempts.every(result => result.status === 'fulfilled' || [409, 503].includes(result.reason.status)));
  second = await one.readNote({ workspace, path: 'Ferry.md' });
  assert.deepEqual(second, { text: 'Draft ' + round + '.' + saved, revision: attempts[saved].value.revision });
  revision = second.revision;
}
const sameName = await Promise.allSettled(Array.from({ length: 6 }, () =>
  whenFree(() => one.createNote({ workspace, path: 'Once.md' }))));
assert.equal(sameName.filter(result => result.status === 'fulfilled').length, 1);
const days = await Promise.all(Array.from({ length: 6 }, () =>
  whenFree(() => one.openDailyNote({ workspace, path: 'Daily/Once.md' }))));
assert.equal(days.filter(day => day.created).length, 1);
for (const path of ['Once.md', 'Daily/']) {
  await one.trashNote({ workspace, path, revision: (await one.readNote({ workspace, path })).revision });
}
const trashed = (await one.listTrash({ workspace })).length;
// The same save again, as after a lost answer.
assert.equal((await one.saveNote({ workspace, path: 'Ferry.md', revision: '1', text: second.text })).revision, second.revision);
console.log('PASS Markdown is stored exactly and only one of six simultaneous saves, creates or daily notes wins');

const large = 'é'.repeat(512 * 1024);
await one.createNote({ workspace, path: 'Large.md', text: large });
assert.equal((await one.readNote({ workspace, path: 'Large.md' })).text, large);
await refuses(one.createNote({ workspace, path: 'Larger.md', text: large + '.' }), 413);
for (const path of ['../Up.md', '/Root.md', '.hidden.md', 'a//b.md', 'note.txt', 'node_modules/a.md', 'a\\b.md', '']) {
  await refuses(one.createNote({ workspace, path }), 400);
}
await refuses(one.createNote({ workspace, path: 'Missing/Note.md' }), 400);
await refuses(one.createNote({ workspace, path: 'ferry.MD' }), 409);
console.log('PASS size limits, unsafe paths and names that differ only by case');

const day = await one.openDailyNote({ workspace, path: 'Journal/2026/Today.md' });
assert.equal(day.created, true);
assert.equal((await one.openDailyNote({ workspace, path: 'Journal/2026/Today.md' })).created, false);
const folder = await one.readNote({ workspace, path: 'Journal/' });
await one.createNote({ workspace, path: 'Journal/Loose.md' });
await refuses(one.trashNote({ workspace, path: 'Journal/', revision: folder.revision }), 409);
const move = async (path, target) =>
  one.moveNote({ workspace, path, target, revision: (await one.readNote({ workspace, path })).revision });
await refuses(move('Journal/', 'Journal/2026/Inside/'), 400);
await refuses(move('Journal/Loose.md', 'Welcome.md'), 409);
await move('Journal/', 'journal/');
await move('journal/', 'Diary/');
assert.deepEqual(await listing(), {
  notes: ['Diary/2026/Today.md', 'Diary/Loose.md', 'Ferry.md', 'Large.md', 'Welcome.md'],
  folders: ['Diary/', 'Diary/2026/'],
});
const { token } = await one.trashNote({ workspace, path: 'Diary/', revision: (await one.readNote({ workspace, path: 'Diary/' })).revision });
assert.deepEqual((await listing()).folders, []);
assert.deepEqual((await one.listTrash({ workspace })).slice(0, -trashed).map(({ path, count }) => ({ path, count })), [{ path: 'Diary/', count: 4 }]);
await one.createNote({ workspace, path: 'diary/' });
await refuses(one.restoreNote({ workspace, token }), 409);
await move('diary/', 'Other/');
assert.equal((await one.restoreNote({ workspace, token })).paths.length, 4);
await refuses(one.restoreNote({ workspace, token }), 404);
assert.deepEqual((await listing()).folders, ['Diary/', 'Diary/2026/', 'Other/']);
console.log('PASS daily notes, moving folders, trash and restore');

const { id } = await one.createWorkspace({ name: 'Imported' });
const many = Array.from({ length: 230 }, (_, i) => ({ path: 'Note ' + i + '.md', text: '# ' + i }));
await one.importNotes({ workspace: id, notes: many });
assert.equal((await one.listNotes({ workspace: id })).notes.length, 230);
assert.equal((await one.deleteWorkspace({ workspace: id })).workspaces.length, 1);
await refuses(one.readNote({ workspace: id, path: 'Note 0.md' }), 404);
await refuses(two.restoreWorkspace({ workspace: id }), 404);
assert.deepEqual((await one.listDeletedWorkspaces({})).map(item => item.name), ['Imported']);
await one.restoreWorkspace({ workspace: id });
assert.equal((await one.readNote({ workspace: id, path: 'Note 229.md' })).text, '# 229');
console.log('PASS a workspace of 230 notes imports, deletes and restores whole');
