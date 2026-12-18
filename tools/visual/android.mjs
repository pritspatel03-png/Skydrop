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
  const prototype = /^(C02|S1x-01|S1x-02--permission|S1x-09)\.png$|^S6x-/.test(file);
  rows.push(`<article data-app="${app}" data-pass="${percent <= maxDiffPercent}" data-percent="${percent}" data-preview="${prototype}"><h2>${file} ${prototype ? '(visual prototype)' : ''} · ${percent.toFixed(2)}% difference · limit ${maxDiffPercent}% · ${percent <= maxDiffPercent ? 'Pass' : 'Fail'}</h2>
    <div>${['ref-' + file, file, file.replace(/\.png$/, '.diff.png')].map((src, i) => `<figure><figcaption>${['Kit', 'Emulator', 'Difference'][i]}</figcaption><a href="${src}"><img loading="lazy" src="${src}" alt="${src}"></a></figure>`).join('')}</div></article>`);
  results.push({
    file,
    app,
    prototype,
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
nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:12px;background:#fff;position:sticky;top:0}select,input{font:inherit;padding:6px;border:1px solid #ccc;border-radius:8px}h2{font-size:18px;margin-top:48px}div{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}figure{margin:0}figcaption{margin-bottom:8px}img{width:100%;border:1px solid #ddd}
</style><h1>SkyDrop Android visual checks</h1><p>${results.length} of ${total} references compared. ${results.filter((r) => r.pass).length} passed. Each image opens at full size.</p>
<p>Development gallery with simulated data. Screens mount in isolation, so navigator chrome such as the Customer tab bar can differ from the live app. Visual prototypes are labeled. This check covers static appearance only.</p><p>Captures include the Android keyboard, system bars and any development controls. No pixels are masked. The kit references use a simulated keyboard. Pixelmatch threshold 0.1, ignoring antialiasing.</p>
<nav><input type="search" placeholder="Find screen" aria-label="Find screen">
<select aria-label="App"><option value="">Both apps</option><option value="customer">Customer</option><option value="hub">Hub</option></select>
<select aria-label="Result"><option value="">All results</option><option value="false">Fail</option><option value="true">Pass</option><option value="preview">Visual prototypes</option></select>
<select aria-label="Order"><option value="0">Kit order</option><option value="-1">Largest difference</option><option value="1">Smallest difference</option></select>
<output></output></nav><main>${rows.join('')}</main>
<script>
const items=Array.from(document.querySelectorAll('article'));
const [search,app,result,sort]=document.querySelectorAll('input,select');
function show(){
 const selected=items.filter(row=>row.querySelector('h2').textContent.toLowerCase().includes(search.value.toLowerCase()) &&
 (!app.value||row.dataset.app===app.value) &&
 (!result.value||(result.value==='preview'?row.dataset.preview==='true':row.dataset.pass===result.value)));
 selected.sort((a,b)=>Number(sort.value)*(a.dataset.percent-b.dataset.percent));
 document.querySelector('main').replaceChildren(...selected);
 document.querySelector('output').textContent=selected.length+' screens';
}
document.querySelector('nav').addEventListener('input',show);
show();
</script>`,
);
writeFileSync(join(dir, 'results.json'), JSON.stringify(results, null, 2));
console.table(results);
if (results.length !== total || !results.length || results.some((r) => !r.pass))
  process.exitCode = 1;
