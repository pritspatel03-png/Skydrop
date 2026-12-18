// S6-DA-01: one-command demo reset. Restores skydrop_demo from the fixed dump
// (scripts/demo/build-dump.sh builds it), clears Redis, and resets the simulator
// drones to their hubs at 100%. Fast (restore, not re-seed) and identical every
// time. Target: under 60 s.
import { config } from 'dotenv';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

config();
const url = new URL(process.env.DATABASE_URL ?? '');
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    !['postgresql:', 'postgres:'].includes(url.protocol) || process.env.NODE_ENV === 'production') {
  throw new Error('Demo reset requires local development PostgreSQL');
}
const DUMP = 'data/demo/skydrop_demo.dump';
if (!existsSync(DUMP)) throw new Error(`Missing ${DUMP} — run: bash scripts/demo/build-dump.sh`);

const t0 = Date.now();
const dc = (args, opts = {}) =>
  spawnSync('docker', ['compose', ...args], { stdio: ['inherit', 'inherit', 'inherit'], ...opts });

const psql = (db, sql) =>
  dc(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'skydrop', '-d', db, '-c', sql]);

// 1. Recreate the demo database (FORCE drops any open demo connections).
// DROP/CREATE DATABASE can't run in a transaction, so issue them separately.
let r = psql('postgres', 'DROP DATABASE IF EXISTS skydrop_demo WITH (FORCE);');
if (r.status !== 0) process.exit(r.status ?? 1);
r = psql('postgres', 'CREATE DATABASE skydrop_demo;');
if (r.status !== 0) process.exit(r.status ?? 1);

// 2. Restore the dump (stream the host file into the container's pg_restore).
r = dc(['exec', '-T', 'db', 'pg_restore', '--no-owner', '--no-privileges', '-U', 'skydrop', '-d', 'skydrop_demo'],
  { input: readFileSync(DUMP), stdio: ['pipe', 'inherit', 'inherit'] });
if (r.status !== 0) process.exit(r.status ?? 1);

// 3. Clear Redis (best-effort — a demo doesn't depend on cached values).
if (dc(['exec', '-T', 'redis', 'redis-cli', 'FLUSHALL'], { stdio: 'ignore' }).status !== 0)
  console.warn('  (redis flush skipped — redis not running)');

// 4. Reset simulator drones to hubs at 100% (startup state); best-effort.
if (dc(['restart', 'simulator'], { stdio: 'ignore' }).status !== 0)
  console.warn('  (simulator reset skipped — not running)');

const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`Demo reset complete in ${secs}s (skydrop_demo restored from ${DUMP}).`);
if (Number(secs) > 60) console.warn(`  WARNING: reset took ${secs}s (target < 60s).`);
