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
for (const { reference, app, maxDiffPercent, mask } of specs) {
  if (app === 'dashboard') continue;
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
  results.push({
    file,
    percent: percent.toFixed(3),
    maxDiffPercent,
    pass: percent <= maxDiffPercent,
    unmasked: mask?.length > 0,
  });
}
console.table(results);
if (!results.length || results.some((r) => !r.pass)) process.exitCode = 1;
