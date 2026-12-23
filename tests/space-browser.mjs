import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import playwright from 'playwright';
import { createUser, signIn, url } from './space-users.mjs';

const engine = process.env.WHITMAN_BROWSER || 'chromium';
const { username, password } = await createUser('browser');
const { actions } = await signIn(username, password);
const dir = await mkdtemp(join(tmpdir(), 'whitman-space-'));
const folder = join(dir, 'Field Notes');
await mkdir(join(folder, 'Trips', '.private'), { recursive: true });
await writeFile(join(folder, 'Home.md'), 'Read [[Ferry]].\r\n');
await writeFile(join(folder, 'Trips', 'Ferry.md'), '# Ferry\n\nLeaves at nine.\n');
await writeFile(join(folder, 'Trips', '.private', 'Hidden.md'), 'Hidden');
await writeFile(join(folder, 'Photo.txt'), 'Not Markdown');
await writeFile(join(folder, 'Latin.md'), Buffer.from([0x63, 0x61, 0x66, 0xe9]));

const browser = await playwright[engine].launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 800 }, acceptDownloads: true });
  const errors = [];
  context.on('page', page => {
    page.setDefaultTimeout(12000);
    page.on('pageerror', error => {
      // The WordPress theme animates page changes. Chromium reports each one it skips.
      if (!/^Transition was (aborted|skipped)/.test(error.message)) errors.push(error.message);
    });
  });
  const page = await context.newPage();
  const canvas = page.frameLocator('iframe[name="editor-canvas"]');
  const button = (name, scope = page) => scope.getByRole('button', { name, exact: true });
  const menuItem = name => page.getByRole('menuitem', { name, exact: true });
  const dialog = name => page.getByRole('dialog', { name, exact: true });
  const status = (text, scope = page) => scope.getByRole('status').filter({ hasText: text }).first().waitFor({ state: 'attached' });
  const { main: workspace } = await actions.openLibrary({});
  const stored = async (path, id = workspace) => (await actions.readNote({ workspace: id, path })).text;
  async function expectStored(path, expected, id) {
    for (let i = 0; i < 50 && !(await stored(path, id)).includes(expected); i++) await page.waitForTimeout(100);
    assert.ok((await stored(path, id)).includes(expected), await stored(path, id));
  }

  // Signing in returns to the address that was opened.
  await page.goto(url + '/notes/welcome');
  assert.match(page.url(), /wp-login\.php/);
  assert.match(await page.getByRole('link', { name: 'Sign in with Spacefast' }).getAttribute('href'), /return=%2Fnotes%2Fwelcome(%2F)?$/);
  await page.locator('#user_login').fill(username);
  await page.locator('#user_pass').fill(password);
  await page.locator('#wp-submit').click();
  await canvas.locator('h1', { hasText: 'Welcome to Whitman' }).waitFor();
  assert.equal(await page.title(), 'Welcome.md – Whitman');
  const at = path => page.waitForFunction(path => location.pathname + location.search === path, path);
  await at('/notes/welcome');
  const intro = canvas.locator('p', { hasText: 'only you can open them' });
  await intro.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' First edit.');
  await expectStored('Welcome.md', 'only you can open them. First edit.');
  assert.ok((await stored('Welcome.md')).endsWith('run a command.\n'));
  await page.reload();
  await canvas.locator('p', { hasText: 'First edit.' }).waitFor();
  console.log('PASS signing in, autosave and reload keep the Markdown');

  await button('New Markdown file').click();
  await dialog('New Markdown file').getByRole('textbox').fill('Ideas');
  await button('Create file').click();
  await page.getByRole('tab', { name: 'Ideas.md' }).waitFor();
  await canvas.locator('p[contenteditable="true"]').first().click();
  await page.keyboard.type('Draft one');
  await expectStored('Ideas.md', 'Draft one');
  await status('Saved');
  await at('/notes/ideas');
  await page.evaluate(() => { window.sameDocument = true; });
  await page.goBack();
  await at('/notes/welcome');
  await canvas.locator('h1', { hasText: 'Welcome to Whitman' }).waitFor();
  await page.goForward();
  await at('/notes/ideas');
  await canvas.locator('p', { hasText: 'Draft one' }).waitFor();
  assert.equal(await page.evaluate(() => window.sameDocument), true);
  await page.goto(url + '/notes/gone');
  await page.getByText('The note at this address was moved, renamed or deleted.').first().waitFor();
  await at('/notes/ideas');
  console.log('PASS every note has an address that signs in, reloads and goes back');

  // Another window's edit appears here, and a competing draft is never overwritten.
  const { revision } = await actions.readNote({ workspace, path: 'Ideas.md' });
  await actions.saveNote({ workspace, path: 'Ideas.md', revision, text: 'From the other window\n' });
  await canvas.locator('p', { hasText: 'From the other window' }).waitFor();
  const latest = await actions.readNote({ workspace, path: 'Ideas.md' });
  await context.route('**/save-note/run', async route => {
    await actions.saveNote({ workspace, path: 'Ideas.md', revision: latest.revision, text: 'Theirs\n' });
    await route.continue();
  }, { times: 1 });
  await canvas.locator('p', { hasText: 'From the other window' }).click();
  await page.keyboard.press('End');
  await page.keyboard.type(' and mine');
  await page.getByText('This note changed in another window').first().waitFor();
  assert.equal(await stored('Ideas.md'), 'Theirs\n');
  assert.match(await canvas.locator('p').first().innerText(), /and mine/);
  await button('Reload saved version').click();
  await button('Discard draft and reload').click();
  await canvas.locator('p', { hasText: 'Theirs' }).waitFor();
  console.log('PASS edits from another window appear and conflicting drafts are kept');

  await context.setOffline(true);
  await canvas.locator('p', { hasText: 'Theirs' }).click();
  await page.keyboard.press('End');
  await page.keyboard.type(' offline');
  await status('Not saved');
  await context.setOffline(false);
  await expectStored('Ideas.md', 'Theirs offline');
  await status('Saved');
  console.log('PASS a draft written offline saves when the connection returns');

  // A host's rate limit refuses the page's first request, then a save.
  for (const call of ['open-library', 'save-note']) {
    await context.route('**/' + call + '/run', route => route.fulfill({ status: 429, contentType: 'text/html', body: 'Slow down' }), { times: 1 });
  }
  await page.reload();
  await canvas.locator('p', { hasText: 'Theirs offline' }).click();
  await page.keyboard.press('End');
  await page.keyboard.type(' twice');
  await expectStored('Ideas.md', 'Theirs offline twice');
  await status('Saved');
  assert.equal(await page.getByText('Not saved').count(), 0);
  console.log('PASS requests refused by a rate limit are sent again');

  await button('File options for Ideas.md').click();
  assert.equal(await page.getByRole('menuitem', { name: /Finder|containing folder/ }).count(), 0);
  await menuItem('Delete').click();
  await button('Move to trash').click();
  await page.getByRole('tab', { name: 'Ideas.md' }).waitFor({ state: 'detached' });
  await page.keyboard.press('ControlOrMeta+,');
  const settings = dialog('Settings');
  await settings.getByRole('tab', { name: 'Trash' }).click();
  await button('Restore Ideas.md', settings).click();
  await settings.getByText('Notes and folders you delete appear here.').waitFor();
  assert.equal(await settings.getByRole('tab', { name: /Git backups|Updates/ }).count(), 0);
  assert.equal(await stored('Ideas.md'), 'Theirs offline twice\n');
  await settings.getByRole('tab', { name: 'Appearance' }).click();
  await settings.getByRole('radio', { name: 'Dark', exact: true }).click();
  await page.locator('html[data-theme="dark"]').waitFor();
  // The WordPress theme styles body too. The page must match the themed canvas.
  const background = body => getComputedStyle(body).backgroundColor;
  assert.equal(await page.locator('body').evaluate(background), await canvas.locator('body').evaluate(background));
  await settings.getByRole('tab', { name: 'Daily notes' }).click();
  await settings.getByRole('switch', { name: 'Enable daily notes' }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('option', { name: /Today's daily note/ }).click();
  await page.getByRole('tab', { name: /^\d{4}-\d{2}-\d{2}\.md$/ }).waitFor();
  // A new note takes focus once it's ready, which closes any open menu.
  await canvas.locator('p[contenteditable="true"]:focus').waitFor();
  console.log('PASS trash, appearance and daily notes');

  await button('Switch workspace, Notes').click();
  await menuItem('Manage workspaces…').click();
  await button('New workspace…', settings).click();
  const chooser = page.waitForEvent('filechooser');
  await button('Import folder…').click();
  await (await chooser).setFiles(folder);
  await button('Switch workspace, Field Notes').waitFor();
  await page.getByText('These files weren’t imported.').filter({ hasText: 'Latin.md' }).first().waitFor();
  const imported = (await actions.listWorkspaces({})).find(item => item.name === 'Field Notes').id;
  assert.deepEqual((await actions.listNotes({ workspace: imported })).notes.map(note => note.path).sort(), ['Home.md', 'Trips/Ferry.md']);
  await canvas.getByRole('link', { name: 'Ferry' }).click();
  await canvas.locator('h1', { hasText: 'Ferry' }).waitFor();
  await at('/field-notes/trips/ferry');
  await page.reload();
  await canvas.locator('h1', { hasText: 'Ferry' }).waitFor();
  await page.keyboard.press('ControlOrMeta+,');
  await button('Workspace options for Field Notes', settings).click();
  const download = page.waitForEvent('download');
  await menuItem('Download as ZIP').click();
  const file = await download;
  assert.equal(file.suggestedFilename(), 'Field Notes.zip');
  const zip = unzipSync(await readFile(await file.path()));
  assert.equal(strFromU8(zip['Field Notes/Home.md']), 'Read [[Ferry]].\r\n');
  assert.equal(strFromU8(zip['Field Notes/Trips/Ferry.md']), '# Ferry\n\nLeaves at nine.\n');
  console.log('PASS importing a folder and downloading it again keeps the files');

  // Saved on the site, so another browser opens the same tabs and theme.
  await page.keyboard.press('Escape');
  const other = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const phone = await other.newPage();
  await phone.goto(url + '/');
  await phone.locator('#user_login').fill(username);
  await phone.locator('#user_pass').fill(password);
  await phone.locator('#wp-submit').click();
  await phone.locator('html[data-theme="dark"]').waitFor();
  await phone.getByRole('tab', { name: /^\d{4}-\d{2}-\d{2}\.md$/ }).waitFor();
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await other.close();

  await page.keyboard.press('ControlOrMeta+,');
  await button('Workspace options for Field Notes', settings).click();
  await menuItem('Move to trash…').click();
  await button('Move to trash').click();
  await button('Switch workspace, Notes').waitFor();
  await page.keyboard.press('ControlOrMeta+,');
  await button('Restore Field Notes', settings).click();
  await button('Workspace options for Field Notes', settings).waitFor();
  assert.equal(await stored('Trips/Ferry.md', imported), '# Ferry\n\nLeaves at nine.\n');
  await settings.getByRole('link', { name: 'Sign out' }).click();
  await page.waitForURL(/action=logout/);
  console.log('PASS tabs and theme follow the account, and a deleted workspace comes back');
  assert.deepEqual(errors, []);
} catch (error) {
  const page = browser.contexts()[0]?.pages()[0];
  await page?.screenshot({ path: join(tmpdir(), 'whitman-space-failure.png') }).catch(() => {});
  throw error;
} finally {
  // WebKit on Linux can hang while closing. The checks are done by then.
  await Promise.race([browser.close(), new Promise(resolve => setTimeout(resolve, 5000))]);
  await rm(dir, { recursive: true, force: true });
}
process.exit(0);
