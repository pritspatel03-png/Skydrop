/**
 * S5-AUTO-00: fail if any app UI introduces a manual drone-flight control.
 * Drones are autonomous; people only supervise (docs/AUTONOMY.md). This scans the
 * three apps for flight-control patterns (joystick, throttle, heading/altitude
 * inputs, "pilot", "take control", "manual flight"). It deliberately does NOT ban
 * the bare word "manual" (used for manual QR entry, which is fine).
 *
 * Run: node tools/checks/no-manual-flight.mjs   (npm run check:autonomy)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const APPS = ['apps/customer_app', 'apps/hub_app', 'apps/dashboard'];
const BANNED = [
  /joystick/i, /\bthrottle\b/i, /\bpilot\b/i, /take\s*control/i, /manual\s*flight/i,
  /heading\s*(input|control|slider)/i, /altitude\s*(input|control|slider)/i,
];
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.expo']);

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (EXTS.has(extname(name))) out.push(p);
  }
  return out;
}

const hits = [];
for (const app of APPS) {
  let files = [];
  try { files = walk(join(root, app)); } catch { continue; }
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    text.split('\n').forEach((line, i) => {
      for (const re of BANNED) {
        if (re.test(line)) hits.push(`${f}:${i + 1}  ${line.trim()}`);
      }
    });
  }
}

if (hits.length) {
  console.error('Manual flight controls are not allowed (AUTONOMY.md). Found:');
  for (const h of hits) console.error('  ' + h);
  process.exit(1);
}
console.log('OK: no manual drone-flight controls in any app.');
