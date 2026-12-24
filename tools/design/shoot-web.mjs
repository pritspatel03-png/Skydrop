// Usage: node tools/design/shoot-web.mjs RO-01 [state...]   (dashboard dev server up on DASH_URL)
// Opens each /dev/gallery state in Chromium at the picture's size and compares it with the kit picture.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [id, ...only] = process.argv.slice(2);
const page = JSON.parse(readFileSync('tools/design/pages.json', 'utf8'))[id];
if (!page) throw new Error(`unknown page ${id}`);
const base = process.env.DASH_URL ?? 'http://localhost:18090';
const browser = await chromium.launch();
for (const [state, [name]] of Object.entries(page.states)) {
  if (only.length && !only.includes(state)) continue;
  const ref = `design-assets/pages/${page.dir}${name ? `--${name}` : ''}.png`;
  const png = readFileSync(ref);
  const tab = await browser.newPage({
    viewport: { width: png.readUInt32BE(16) / 2, height: png.readUInt32BE(20) / 2 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  tab.on('pageerror', (e) => console.log('page error:', e.message));
  await tab.goto(`${base}/dev/gallery/${id}?state=${state}`, { waitUntil: 'networkidle' });
  // Design pages load on demand; without this wait the picture can be empty.
  await tab.locator('.op').first().waitFor({ timeout: 60000 });
  await tab.evaluate(() => document.fonts.ready);
  const shot = join(tmpdir(), `${id}-${state}.png`);
  await tab.screenshot({ path: shot });
  await tab.close();
  process.stdout.write(execFileSync('node', ['tools/design/compare.mjs', shot, ref, 'docs/qa/design']));
}
await browser.close();
