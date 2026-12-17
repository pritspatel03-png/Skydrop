import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { opsFixture } from './ops';
const server = await preview({
  root: 'apps/dashboard',
  preview: { host: '127.0.0.1', port: 18739, strictPort: true },
});
const browser = await chromium.launch();
try {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion });
    const url = await opsFixture(page, 'S5x-10');
    await page.goto('http://127.0.0.1:18739' + url);
    const path = page.locator('svg[aria-label="Daily mean absolute error"] path[stroke-width="3"]');
    await path.waitFor({ state: 'attached', timeout: 10000 });
    const frames = await path.evaluate(
      (el) =>
        new Promise<string[]>(async (resolve) => {
          const samples: string[] = [];
          const start = performance.now();
          do {
            samples.push(el.getAttribute('stroke-dasharray') ?? 'none');
            await new Promise((r) => requestAnimationFrame(r));
          } while (performance.now() - start < 1100);
          resolve(samples);
        }),
    );
    const count = new Set(frames).size;
    console.log(
      reducedMotion,
      frames.length,
      'frames',
      count,
      'distinct path lengths',
      frames.at(-1),
    );
    assert.equal(count > 1, reducedMotion === 'no-preference');
    await page.goto('http://127.0.0.1:18739/stock');
    await page.getByText('Stock-out risk', { exact: true }).last().waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'Low', exact: true }).click();
    const rows = await page.locator('tbody tr').allTextContents();
    assert.equal(rows.length, 3);
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const stream = await (await downloading).createReadStream();
    let csv = '';
    for await (const bytes of stream) csv += bytes.toString();
    assert.equal(csv.split('\n').length, rows.length + 1);
    assert.ok(
      csv
        .split('\n')
        .slice(1)
        .every((line) => line.trimEnd().endsWith('"low"')),
    );
    console.log('Stock filter and CSV passed');
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
