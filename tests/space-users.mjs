import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createClient } from '../sp/_generated/client/client.js';

// The local site from `npm run space:dev`. These tests create accounts and notes.
export const url = (process.env.WHITMAN_URL || '').replace(/\/$/, '');
assert.ok(['localhost', '127.0.0.1'].includes(new URL(url || 'http://unset.invalid').hostname),
  'Set WHITMAN_URL to the Website address printed by `npm run space:dev`.');

export async function signIn(user, password, attempts = 3) {
  const jar = new Map([['wordpress_test_cookie', 'WP Cookie check']]);
  const cookie = () => [...jar].map(([name, value]) => name + '=' + value).join('; ');
  const res = await fetch(url + '/wp-login.php', {
    method: 'POST', redirect: 'manual', headers: { cookie: cookie() },
    body: new URLSearchParams({ log: user, pwd: password, testcookie: '1' }),
  });
  assert.equal(res.status, 302, 'Could not sign in as ' + user);
  for (const line of res.headers.getSetCookie()) {
    const [pair] = line.split(';');
    jar.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1));
  }
  const page = await (await fetch(url + '/', { headers: { cookie: cookie() } })).text();
  const data = /id="wp-script-module-data-@spacepress\/client"[^>]*>([^<]+)</.exec(page);
  // WordPress can drop a session when the same account signs in twice at once.
  if (!data && attempts > 1) return signIn(user, password, attempts - 1);
  assert.ok(data, 'The page must carry the sign-in data createClient() reads.');
  const { nonce } = JSON.parse(data[1]);
  const send = (input, init = {}) => fetch(input, { ...init, headers: { ...init.headers, cookie: cookie() } });
  return { nonce, send, actions: createClient({ url: url + '/wp-json', nonce, fetch: send }).actions };
}

let administrator;
export async function createUser(name, attempts = 3) {
  administrator ??= signIn(process.env.WHITMAN_ADMIN || 'admin', process.env.WHITMAN_ADMIN_PASSWORD || 'spacepress-test-admin');
  const admin = await administrator;
  const username = name + '-' + randomBytes(4).toString('hex');
  const password = randomBytes(12).toString('hex');
  const res = await admin.send(url + '/wp-json/wp/v2/users', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': admin.nonce },
    body: JSON.stringify({ username, password, email: username + '@example.test', roles: ['subscriber'] }),
  });
  // The administrator's session was dropped. Sign in again.
  if (res.status === 403 && attempts > 1) {
    administrator = undefined;
    return createUser(name, attempts - 1);
  }
  assert.equal(res.status, 201, await res.text());
  return { username, password };
}
