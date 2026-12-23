// Run the SpacePress compiler with the `app` settings of spacefast.config.ts.
// The compiler only reads spacepress.config.ts, and Spacefast refuses a project
// that has both, so that file exists only while the compiler runs.
import { spawn } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import config from '../spacefast.config.ts';

const file = new URL('../spacepress.config.ts', import.meta.url);
const source = '// Written by dev/spacepress.mjs from spacefast.config.ts. Edit that file.\n' +
  'import { defineConfig } from "spacepress";\n\nexport default defineConfig(' + JSON.stringify(config.app, null, 2) + ');\n';

let created = true;
try { writeFileSync(file, source, { flag: 'wx' }); }
catch (error) {
  if (error.code !== 'EEXIST') throw error;
  // Another run, such as `npm run space:dev`, is using it and will remove it.
  created = false;
}
process.on('exit', () => { if (created) rmSync(file, { force: true }); });

const [command, ...args] = process.argv.slice(2);
// In the background, the compiler would outlive the file it watches.
if (command === 'dev' && !args.length) args.push('--foreground');
const child = spawn('spacepress', [command, ...args], { stdio: 'inherit' });
// Ctrl+C reaches the compiler from the terminal. A second one would end it
// before it stops WordPress, so only wait here.
process.on('SIGINT', () => {});
for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill(signal));
child.on('error', error => { console.error(error.message); process.exit(1); });
child.on('exit', (code, signal) => process.exit(code ?? (signal === 'SIGINT' ? 0 : 1)));
