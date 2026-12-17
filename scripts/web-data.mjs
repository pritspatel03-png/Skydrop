import { spawnSync } from 'node:child_process';

const python =
  process.platform === 'win32' ? 'cache/web-env/Scripts/python.exe' : 'cache/web-env/bin/python';
const run = spawnSync(python, ['scripts/web_data.py', ...process.argv.slice(2)], {
  stdio: 'inherit',
});
if (run.error) console.error('Set up cache/web-env as described in README.md', run.error.message);
process.exitCode = run.status ?? 1;
