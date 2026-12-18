import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const out = resolve(process.argv[2] || 'tools/visual/report/website');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    for (const reducedMotion of ['reduce', 'no-preference']) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(pathToFileURL(resolve('apps/website/index.html')).href, {
        waitUntil: 'domcontentloaded',
      });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(2200);
      const snapshot = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        sections: document.querySelectorAll('section').length,
        missing: [...document.querySelectorAll('a[href^="#"]')]
          .map((a) => a.hash)
          .filter((hash) => hash && !document.getElementById(hash.slice(1))),
        running: document.getAnimations().filter((a) => a.playState === 'running').length,
        fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
      }));
      console.log(width, reducedMotion, JSON.stringify(snapshot), errors);
      await page.screenshot({ path: resolve(out, width + '-' + reducedMotion + '.png') });
      await page.locator('nav .cta').click({ timeout: 30000 });
      await page.waitForTimeout(1900);
      const top = await page.locator('#partner').evaluate((el) => el.getBoundingClientRect().top);
      console.log('partner top', top);
      await page.close();
      assert.ok(
        snapshot.width <= width &&
          snapshot.sections === 9 &&
          (reducedMotion !== 'reduce' || snapshot.running === 0) &&
          !snapshot.missing.length &&
          !errors.length &&
          top < height &&
          top > -height,
      );
    }
  }
} finally {
  await browser.close();
}
