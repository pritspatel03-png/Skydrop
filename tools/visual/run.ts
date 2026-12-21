/**
 * S3-UI-00 visual test harness (Playwright + pixelmatch).
 *
 *   npm run visual                 # all cases
 *   npm run visual -- --id S3x-03  # one case
 *   npm run visual -- --app hub    # one app
 *
 * Opens each screen's dev gallery route at deviceScaleFactor 2 with reduced
 * motion, greys out masked regions ([data-testid=map|qr|camera]) in BOTH the
 * screenshot and its reference, diffs with pixelmatch, and writes
 * tools/visual/report/index.html. A case whose dev server/route isn't up yet is
 * reported "not built" (yellow), not failed. Exits non-zero only on a real
 * mismatch over the case's maxDiffPercent.
 *
 * Dev servers are started separately; override base URLs with env vars:
 *   VISUAL_CUSTOMER_URL (8081), VISUAL_HUB_URL (8082), VISUAL_DASHBOARD_URL (5173)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright';
import { opsFixture } from './ops';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = resolve(ROOT, 'tools/visual/report');
const DSF = 2; // deviceScaleFactor — references are 2x

const BASE: Record<string, string> = {
  customer: process.env.VISUAL_CUSTOMER_URL ?? 'http://localhost:8081',
  hub: process.env.VISUAL_HUB_URL ?? 'http://localhost:8082',
  dashboard: process.env.VISUAL_DASHBOARD_URL ?? 'http://localhost:5173',
};
const MASK_SELECTORS = ['[data-testid=map]', '[data-testid=qr]', '[data-testid=camera]'];

interface Case {
  id: string;
  state: string;
  app: string;
  reference: string;
  viewport: { width: number; height: number };
  route: string;
  mask: string[];
  maxDiffPercent: number;
  sprint: number | string;
}
type Status = 'pass' | 'fail' | 'not-built' | 'no-reference';
interface Result extends Case {
  status: Status;
  diffPercent?: number;
  refImg?: string;
  outImg?: string;
  diffImg?: string;
  note?: string;
}

function args(): { id?: string; app?: string } {
  const a = process.argv.slice(2);
  const get = (f: string) => {
    const i = a.indexOf(f);
    return i >= 0 ? a[i + 1] : undefined;
  };
  return { id: get('--id'), app: get('--app') };
}

/** Grey out masked regions in a PNG (boxes are in CSS px; scale by DSF). */
function greyBoxes(
  png: PNG,
  boxes: { x: number; y: number; width: number; height: number }[],
): void {
  for (const b of boxes) {
    const x0 = Math.max(0, Math.floor(b.x * DSF)),
      y0 = Math.max(0, Math.floor(b.y * DSF));
    const x1 = Math.min(png.width, Math.ceil((b.x + b.width) * DSF)),
      y1 = Math.min(png.height, Math.ceil((b.y + b.height) * DSF));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (png.width * y + x) << 2;
        png.data[i] = png.data[i + 1] = png.data[i + 2] = 128;
        png.data[i + 3] = 255;
      }
  }
}

async function reachable(page: Page, url: string): Promise<boolean> {
  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 8000 });
    if (!res || res.status() >= 400) return false;
    // explicit placeholder a gallery route renders for an unbuilt screen
    if ((await page.locator('[data-testid=not-built]').count()) > 0) return false;
    if (new URL(page.url()).pathname !== new URL(url).pathname) return false;
    return !!(await page.locator('body').innerText()).trim();
  } catch {
    return false;
  }
}

async function runCase(browser: Browser, c: Case): Promise<Result> {
  const base = BASE[c.app];
  const refPath = resolve(ROOT, c.reference);
  const ctx = await browser.newContext({
    viewport: c.viewport,
    deviceScaleFactor: DSF,
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  try {
    const ops = [
      'S2x-04',
      'S2x-05',
      'S2x-06',
      'O01',
      'O02',
      'S3x-10',
      'S3x-11',
      'S4x-05',
      'S4x-06',
      'S4x-07',
      'S5x-08',
      'S5x-09',
      'S5x-10',
      'S5x-11',
    ].includes(c.id);
    const route = ops ? await opsFixture(page, c.id) : c.route;
    if (!base || !(await reachable(page, base + route))) {
      return { ...c, status: 'not-built', note: `no dev server / route at ${base}${c.route}` };
    }
    if (c.id === 'S2x-04') {
      for (const [i, number] of ['+919825012345', '+919900000001'].entries()) {
        const form = page.locator('form').nth(i);
        await form.locator('input').fill(number);
        await form.locator('button').click();
      }
      await page.getByLabel('Verification code').fill('123', { timeout: 5000 });
      await page.getByRole('alert').waitFor({ timeout: 5000 });
    }
    if (c.id === 'S2x-06') {
      await page.locator('select').selectOption('dp1', { timeout: 5000 });
      await page.locator('input').fill('4821');
      await page.getByRole('button', { name: 'Open', exact: true }).click();
    }
    if (c.id === 'S4x-07')
      await page.getByRole('button', { name: 'Drones on' }).click({ timeout: 5000 });
    if (c.id === 'S2x-05')
      await page.getByText('SD-2421', { exact: true }).click({ timeout: 5000 });
    if (ops && c.id.startsWith('S5x')) {
      if (c.id === 'S5x-11') {
        await page.getByText('SD-2421', { exact: true }).click({ timeout: 4000 });
        await page.getByRole('button', { name: /Garud-4/ }).click({ timeout: 4000 });
      } else if (c.id !== 'S5x-09')
        await page
          .getByText(c.id === 'S5x-10' ? 'Average error' : 'Garud-1', { exact: true })
          .waitFor({ timeout: 5000 });
      if (c.id === 'S5x-09') {
        await page
          .getByLabel('Inspect drone')
          .selectOption({ label: 'Garud-3' }, { timeout: 5000 });
        await page.getByRole('button', { name: /Emergency land/ }).click({ timeout: 5000 });
        const land = page.getByRole('button', { name: 'Land now' });
        if (!(await land.isDisabled())) throw Error('Missing emergency reason guard');
        await page.getByRole('dialog').getByRole('textbox').fill('Wind gust');
        if (!(await land.isEnabled())) throw Error('Reason entry failed');
        await page.getByRole('dialog').getByRole('textbox').fill('');
      }
    }
    await page.waitForTimeout(150); // let fonts settle (clock is frozen in the gallery)
    const shot = PNG.sync.read(await page.screenshot());

    // collect mask boxes present on the page
    const boxes: { x: number; y: number; width: number; height: number }[] = [];
    for (const sel of MASK_SELECTORS.filter((selector) => c.mask.includes(selector))) {
      for (const el of await page.locator(sel).all()) {
        const b = await el.boundingBox();
        if (b) boxes.push(b);
      }
    }
    // Only the exposed tile layer is volatile. Keep both sets of controls,
    // the reference side panels, live markers panel and any dialog in the diff.
    if (c.mask.includes('[data-testid=map]')) {
      const map = page.getByTestId('live-map');
      if (await map.count()) {
        const b = await map.boundingBox();
        if (b) {
          const left = Math.max(b.x, 332),
            right = Math.min(1084, b.x + b.width);
          const top = Math.max(85, b.y),
            bottom = b.y + b.height;
          const dialog = await page
            .locator('dialog[open]')
            .first()
            .boundingBox({ timeout: 150 })
            .catch(() => null);
          if (right > left && bottom > top) {
            if (dialog) {
              const y1 = Math.min(dialog.y, 260),
                y2 = Math.max(dialog.y + dialog.height, 650);
              if (y1 > top) boxes.push({ x: left, y: top, width: right - left, height: y1 - top });
              if (bottom > y2)
                boxes.push({ x: left, y: y2, width: right - left, height: bottom - y2 });
            } else boxes.push({ x: left, y: top, width: right - left, height: bottom - top });
          }
        }
      }
    }
    if (!existsSync(refPath)) {
      writeFileSync(resolve(OUT, `${c.id}--${c.state}.out.png`), PNG.sync.write(shot));
      return {
        ...c,
        status: 'no-reference',
        outImg: `${c.id}--${c.state}.out.png`,
        note: 'no reference picture',
      };
    }
    const ref = PNG.sync.read(readFileSync(refPath));
    if (ref.width !== shot.width || ref.height !== shot.height) {
      return {
        ...c,
        status: 'fail',
        note: `size ${shot.width}x${shot.height} != reference ${ref.width}x${ref.height}`,
        refImg: writeCopy(ref, `${c.id}--${c.state}.ref.png`),
        outImg: writeCopy(shot, `${c.id}--${c.state}.out.png`),
      };
    }
    greyBoxes(shot, boxes);
    greyBoxes(ref, boxes);
    const diff = new PNG({ width: ref.width, height: ref.height });
    const bad = pixelmatch(ref.data, shot.data, diff.data, ref.width, ref.height, {
      threshold: 0.1,
      includeAA: false,
    });
    const pct = (bad / (ref.width * ref.height)) * 100;
    return {
      ...c,
      status: pct <= c.maxDiffPercent ? 'pass' : 'fail',
      diffPercent: Math.round(pct * 100) / 100,
      refImg: writeCopy(ref, `${c.id}--${c.state}.ref.png`),
      outImg: writeCopy(shot, `${c.id}--${c.state}.out.png`),
      diffImg: writeCopy(diff, `${c.id}--${c.state}.diff.png`),
    };
  } finally {
    await ctx.close();
  }
}

function writeCopy(png: PNG, name: string): string {
  writeFileSync(resolve(OUT, name), PNG.sync.write(png));
  return name;
}

function report(results: Result[]): void {
  const color: Record<Status, string> = {
    pass: '#2E7D32',
    fail: '#C62828',
    'not-built': '#B58900',
    'no-reference': '#6A6A6A',
  };
  const rows = results
    .map(
      (r) => `
    <tr>
      <td><b>${r.id}</b><br><small>${r.app} · ${r.state}</small></td>
      <td style="color:${color[r.status]};font-weight:600">${r.status}${r.diffPercent !== undefined ? ` (${r.diffPercent}%)` : ''}<br><small>${r.note ?? ''}</small></td>
      <td>${r.refImg ? `<img src="${r.refImg}" width="240">` : ''}</td>
      <td>${r.outImg ? `<img src="${r.outImg}" width="240">` : ''}</td>
      <td>${r.diffImg ? `<img src="${r.diffImg}" width="240">` : ''}</td>
    </tr>`,
    )
    .join('');
  writeFileSync(
    resolve(OUT, 'index.html'),
    `<!doctype html><meta charset=utf-8><title>SkyDrop visual tests</title>
     <style>body{font:14px system-ui;background:#111;color:#eee}table{border-collapse:collapse;width:100%}
     td{border:1px solid #333;padding:8px;vertical-align:top}img{background:#222}</style>
     <h1>Visual tests — ${results.length} cases</h1>
     <table><tr><th>case</th><th>status</th><th>reference</th><th>yours</th><th>diff</th></tr>${rows}</table>`,
  );
}

async function main(): Promise<void> {
  const { id, app } = args();
  let cases = ['', '.sprint3', '.sprint4', '.sprint5', '.sprint8', '.hub-phone'].flatMap(
    (suffix) =>
      JSON.parse(
        readFileSync(resolve(ROOT, 'tools/visual/screens' + suffix + '.json'), 'utf8'),
      ) as Case[],
  );
  cases = [...new Map(cases.map((c) => [c.reference, c])).values()];
  if (process.argv.includes('--inventory')) {
    const missing = cases.filter((c) => !existsSync(resolve(ROOT, c.reference)));
    console.log(cases.length + ' states, ' + missing.length + ' missing references');
    for (const c of missing) console.error(c.reference);
    process.exitCode = missing.length ? 1 : 0;
    return;
  }
  if (id) cases = cases.filter((c) => c.id === id);
  if (app) cases = cases.filter((c) => c.app === app);
  if (!cases.length) {
    console.error('no matching cases');
    process.exit(2);
  }

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });

  let browser: Browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.error(
      'Playwright chromium not installed — run `npx playwright install chromium`.',
      (e as Error).message,
    );
    process.exit(2);
  }
  const results: Result[] = [];
  for (const c of cases) {
    results.push(await runCase(browser, c));
    const last = results[results.length - 1];
    console.log(
      `${last.status.padEnd(12)} ${c.id} (${c.app})${last.diffPercent !== undefined ? ` ${last.diffPercent}%` : ''}`,
    );
  }
  await browser.close();
  report(results);

  const failed = results.filter((r) => r.status === 'fail');
  const built = results.filter((r) => r.status !== 'not-built');
  console.log(
    `\n${built.length}/${results.length} built · ${results.filter((r) => r.status === 'pass').length} pass · ${failed.length} fail · report: tools/visual/report/index.html`,
  );
  process.exit(
    failed.length || (process.argv.includes('--strict') && results.some((r) => r.status !== 'pass'))
      ? 1
      : 0,
  );
}

void main();
