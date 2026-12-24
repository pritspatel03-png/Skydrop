// Usage: node tools/design/shoot.mjs RC-02 [state...]   (emulator and Metro up: tools/design/up.ps1)
// Opens each /dev/gallery state, screenshots it and compares it with the kit picture.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const adb = 'D:/SkyDropAndroid/Sdk/platform-tools/adb.exe';
const run = (...args) => execFileSync(adb, ['-s', 'emulator-5580', ...args], { maxBuffer: 1 << 26 });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const [id, ...only] = process.argv.slice(2);
const page = JSON.parse(readFileSync('tools/design/pages.json', 'utf8'))[id];
if (!page) throw new Error(`unknown page ${id}`);
const pkg = page.dir.startsWith('2-') ? 'com.skydrop.hub' : 'com.skydrop.customer';
const scheme = page.dir.startsWith('2-') ? 'skydrophub' : 'skydrop';

for (const [state, [name, maskFrom]] of Object.entries(page.states)) {
  if (only.length && !only.includes(state)) continue;
  if (page.dir.startsWith('2-')) {
    // Hub frames are tablet or phone: fit the screen to the picture plus status and navigation bars.
    const png = readFileSync(`design-assets/pages/${page.dir}${name ? `--${name}` : ''}.png`);
    const size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20) + 168}`;
    if (!String(run('shell', 'wm size')).includes(`Override size: ${size}`)) {
      run('shell', `wm size ${size}`);
      await sleep(8000);
      // The app restarts on a resize; its first page would be shot too early.
      run('shell', `am start -a android.intent.action.VIEW -d "${scheme}://dev/gallery/${id}?state=${state}" -p ${pkg}`);
      await sleep(20000);
    }
  }
  run('shell', `am start -a android.intent.action.VIEW -d "${scheme}://dev/gallery/${id}?state=${state}" -p ${pkg}`);
  await sleep(Number(process.env.WAIT_MS ?? 15000));
  const shot = join(tmpdir(), `${id}-${state}.png`);
  writeFileSync(shot, run('exec-out', 'screencap', '-p'));
  process.stdout.write(
    execFileSync('node', ['tools/design/compare.mjs', shot, `design-assets/pages/${page.dir}${name ? `--${name}` : ''}.png`, 'docs/qa/design', '48', ...(maskFrom ? [String(maskFrom)] : [])]),
  );
}
