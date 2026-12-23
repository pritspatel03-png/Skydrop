// Usage: node tools/design/compare.mjs <emulator.png> <reference.png> <out-dir> [cropTopPx] [maskFromY]
// Crops the screenshot to the reference size, masks everything below maskFromY (design px, for the
// phone keyboard), prints the share of differing pixels and writes reference | app | diff side by side.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const [shotPath, refPath, out, cropTop = '0', maskFrom] = process.argv.slice(2);
if (!out) throw new Error('usage: compare.mjs <shot> <reference> <out-dir> [cropTopPx] [maskFromY]');
const ref = PNG.sync.read(readFileSync(refPath));
const shot = PNG.sync.read(readFileSync(shotPath));
const { width, height } = ref;
const app = new PNG({ width, height });
PNG.bitblt(shot, app, 0, Number(cropTop), width, Math.min(height, shot.height - Number(cropTop)), 0, 0);
if (maskFrom) {
  for (const image of [ref, app]) image.data.fill(128, Number(maskFrom) * 2 * width * 4);
}
const diff = new PNG({ width, height });
const count = pixelmatch(ref.data, app.data, diff.data, width, height, { threshold: 0.1 });
const side = new PNG({ width: width * 3, height });
[ref, app, diff].forEach((image, i) => PNG.bitblt(image, side, 0, 0, width, height, i * width, 0));
mkdirSync(out, { recursive: true });
writeFileSync(join(out, basename(refPath)), PNG.sync.write(side));
console.log(`${basename(refPath)}: ${((100 * count) / (width * height)).toFixed(2)}% different`);
