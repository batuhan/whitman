import assert from 'node:assert/strict';
import test from 'node:test';
import { addressOf, findNote, findWorkspace, sessionAt } from '../src/workspace/address.mjs';

const folders = [{ id: '1', root: 'Notes' }, { id: '2', root: 'Field Notes' }, { id: '3', root: 'field notes' }, { id: '4', root: 'wp-admin' }, { id: '5', root: '日記' }];
const files = ['Welcome.md', 'Research/Ferry timetable.md', 'Übersicht & Pläne.md', 'a b.md', 'A-B.markdown', '!!!.md'];
const at = address => new URL(address, 'https://notes.example');

test('every note has its own address that finds it again', () => {
  assert.equal(addressOf(folders, '1', files, 'Research/Ferry timetable.md'), '/notes/research/ferry-timetable');
  assert.equal(addressOf(folders, '1', files), '/notes');
  assert.equal(addressOf(folders, 'gone', files), '/');
  for (const { id } of folders) for (const file of files) {
    const location = at(addressOf(folders, id, files, file));
    assert.equal(findWorkspace(folders, location).id, id);
    assert.equal(findNote(files, location), file);
  }
});

test('shared names and names the site answers itself get the workspace number', () => {
  assert.equal(addressOf(folders, '2'), '/field-notes-2');
  assert.equal(addressOf(folders, '4'), '/wp-admin-4');
  assert.equal(findWorkspace([folders[1]], at('/field-notes-2')).id, '2');
});

test('an address without a note, with a missing note or broken encoding is told apart', () => {
  assert.equal(findNote(files, at('/notes')), undefined);
  assert.equal(findNote(files, at('/notes/gone')), null);
  assert.equal(findNote(files, at('/notes?note=Gone.md')), null);
  assert.equal(findWorkspace(folders, { pathname: '/%E0%A4%A' }), undefined);
});

test('opening an address keeps the other tabs', () => {
  assert.deepEqual(sessionAt({ paths: ['a.md'], active: 'a.md', sidebar: false }, 'b.md'), { paths: ['a.md', 'b.md'], active: 'b.md', sidebar: false });
  assert.equal(sessionAt(null, undefined), null);
});
