// Recolours the kit's drawings (docs/design/illustrations, original art) to the Patang tokens,
// then writes the dashboard SVGs and the phone/tablet PNGs. Run: node tools/design/recolour-scenes.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const root = new URL('../../', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('packages/shared/src/theme/tokens.json', root), 'utf8'));
const c = tokens.colors, hub = tokens.hub, d = tokens.dashboard;

// original hex -> token colour. Shading is kept by choosing a different token per shade.
const MAP = {
  '#0E1B2C': c.ink, '#FFFFFF': c.surface, '#FFF': c.surface,
  '#1659D6': c.primary, '#3B78E8': hub.sky, '#0F45AD': c.primary,
  '#DCE8FB': c.surfaceAlt, '#E3EAF2': c.surfaceAlt, '#A9C6F5': d.link, '#86ADEB': d.link,
  '#C6D2E0': c.borderStrong, '#A3B3C6': d.muted, '#8FA1B7': d.muted, '#9FB0C7': d.muted,
  '#5F738C': c.muted, '#5A6C84': c.muted, '#33445A': c.muted,
  '#5B4BD6': hub.droneText, '#EFEDFE': hub.droneTint, '#B8AFFA': d.flight, '#7C6CF2': d.flight,
  '#F3ECDF': c.sandSoft, '#E2D5BF': c.warningTint, '#CDBC9F': tokens.modes.bike, '#B9A888': tokens.modes.bike, '#B7A27F': tokens.modes.bike,
  '#FFE3A3': c.warningTint, '#FFC53D': c.warning, '#DE9F16': tokens.modes.bike,
};
const norm = (h) => h.toUpperCase();

const src = new URL('docs/design/illustrations/', root);
const outSvg = new URL('apps/dashboard/src/assets/scenes/', root);
const outPng = ['apps/customer_app/assets/scenes/', 'apps/hub_app/assets/scenes/'].map((p) => new URL(p, root));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 480, height: 480 }, deviceScaleFactor: 1 });
for (const f of readdirSync(src).filter((n) => n.endsWith('.svg'))) {
  const svg = readFileSync(new URL(f, src), 'utf8').replace(/#[0-9A-Fa-f]{3,8}\b/g, (h) => {
    const to = MAP[norm(h)];
    if (!to) throw new Error(`${f}: no token for ${h}`);
    return to;
  });
  writeFileSync(new URL(f, outSvg), svg);
  await page.setContent(`<body style="margin:0;background:transparent">${svg.replace('<svg ', '<svg width="480" height="480" ')}</body>`);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: 480, height: 480 } });
  for (const o of outPng) writeFileSync(new URL(f.replace('.svg', '.png'), o), png);
}
await browser.close();
console.log('recoloured');
