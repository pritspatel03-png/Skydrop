/**
 * S5-DATA-00: dev-only weather override for demos (SYNTHETIC-DATA.md section 6).
 *
 *   npx tsx scripts/demo/weather.ts --wind 12 --gust 15   # force the next reading
 *   npx tsx scripts/demo/weather.ts --clear               # remove the override
 *
 * Writes data/raw/weather/override.json. The S5-BE-01 weather service, in dev mode
 * only (NODE_ENV !== 'production'), reads this file first so a demo can trigger or
 * clear a go/no-go hold without waiting for real weather. No running API needed.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(here, '../../data/raw/weather/override.json');

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (a.startsWith('--')) args.set(a.slice(2), process.argv[i + 1] ?? 'true');
}

if (args.has('clear')) {
  rmSync(FILE, { force: true });
  console.log(`cleared ${FILE}`);
} else {
  const wind = Number(args.get('wind') ?? 12);
  const gust = Number(args.get('gust') ?? 15);
  const precip = Number(args.get('precip') ?? 0);
  if (!Number.isFinite(wind) || !Number.isFinite(gust)) {
    console.error('usage: --wind <m/s> --gust <m/s> [--precip <mm/h>] | --clear');
    process.exit(1);
  }
  mkdirSync(dirname(FILE), { recursive: true });
  const body = { wind_speed_ms: wind, wind_gusts_ms: gust, precipitation_mm: precip, set_at: new Date().toISOString() };
  writeFileSync(FILE, JSON.stringify(body, null, 2));
  console.log(`override set -> wind ${wind} m/s, gust ${gust} m/s, precip ${precip} mm/h (dev only)`);
}
