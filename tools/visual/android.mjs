// Compare unmodified emulator captures named after the reference PNGs.
// Run from the repo root with node tools/visual/android.mjs <capture directory>.
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
const dir = process.argv[2];
if (!dir) throw new Error('Pass a native capture directory');
const specs = readdirSync('tools/visual')
  .filter((f) => /^screens.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join('tools/visual', f), 'utf8')));
const results = [];
const seen = new Set();
const rows = [];
for (const { reference, app, maxDiffPercent, mask } of specs) {
  if (app === 'dashboard' || seen.has(reference)) continue;
  seen.add(reference);
  const file = basename(reference);
  const actual = join(dir, file);
  if (!existsSync(actual)) continue;
  const ref = PNG.sync.read(readFileSync(reference));
  const shot = PNG.sync.read(readFileSync(actual));
  const { width, height } = ref;
  if (width !== shot.width || height !== shot.height)
    throw new Error(file + ' has the wrong viewport');
  const diff = new PNG({ width, height });
  const count = pixelmatch(ref.data, shot.data, diff.data, width, height, {
    threshold: 0.1,
    includeAA: false,
  });
  const percent = (100 * count) / (width * height);
  writeFileSync(actual.replace(/\.png$/, '.diff.png'), PNG.sync.write(diff));
  writeFileSync(join(dir, 'ref-' + file), readFileSync(reference));
  rows.push(`<article><h2>${file} · ${percent.toFixed(2)}% difference · limit ${maxDiffPercent}% · ${percent <= maxDiffPercent ? 'Pass' : 'Fail'}</h2>
    <div>${['ref-' + file, file, file.replace(/\.png$/, '.diff.png')].map((src, i) => `<figure><figcaption>${['Kit', 'Emulator', 'Difference'][i]}</figcaption><a href="${src}"><img src="${src}" alt="${src}"></a></figure>`).join('')}</div></article>`);
  results.push({
    file,
    percent: percent.toFixed(3),
    maxDiffPercent,
    pass: percent <= maxDiffPercent,
    unmasked: mask?.length > 0,
  });
}
const total = new Set(specs.filter((s) => s.app !== 'dashboard').map((s) => s.reference)).size;
writeFileSync(
  join(dir, 'index.html'),
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SkyDrop Android visual checks</title><style>
body{font:16px/1.5 system-ui;background:#faf8f4;color:#0e1b2c;max-width:1250px;margin:auto;padding:24px}
h2{font-size:18px;margin-top:48px}div{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}figure{margin:0}figcaption{margin-bottom:8px}img{width:100%;border:1px solid #ddd}
</style><h1>SkyDrop Android visual checks</h1><p>${results.length} of ${total} references compared. ${results.filter((r) => r.pass).length} passed. Each image opens at full size.</p>
<p>Captures include the Android keyboard, system bars and any development controls. No pixels are masked. The kit references use a simulated keyboard. Pixelmatch threshold 0.1, ignoring antialiasing.</p>${rows.join('')}`,
);
console.table(results);
if (!results.length || results.some((r) => !r.pass)) process.exitCode = 1;
