// Usage: node tools/design/shoot-real.mjs page out.png ["button to click" ...]
// page has no leading slash ("" is the live map): Git Bash rewrites a leading slash.
// Pictures a real dashboard page on its built-in sample data (/sandbox), and lists page errors.
import { chromium } from 'playwright';

const [path, out, ...clicks] = process.argv.slice(2);
const base = process.env.DASH_URL ?? 'http://localhost:18090';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tab = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
tab.on('pageerror', (e) => console.log('page error:', e.message));
tab.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 200)));
await tab.goto(`${base}/sandbox/${path}`);
await tab.locator('.ops-rail').waitFor({ timeout: 60000 });
await tab.waitForTimeout(6000);
for (const click of clicks) {
  await tab.getByLabel(click).or(tab.getByRole('button', { name: click })).first().click();
  await tab.waitForTimeout(3000);
}
await tab.screenshot({ path: out, timeout: 60000 });
await browser.close();
