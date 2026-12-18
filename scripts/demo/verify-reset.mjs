// S6-DA-01 acceptance check: reset twice and prove the two criteria —
//   AC1: each reset finishes in under 60 s
//   AC2: dashboard insight data is identical after every reset
// Exits non-zero (with a PASS/FAIL line per criterion) if either fails.
// Run: npm run demo:verify   (needs the db container up and the demo dump built)
import { spawnSync } from 'node:child_process';

// Hash of the insight rows the dashboard reads (ml_runs / hotspots / demand /
// meta). Restore-from-dump makes this stable; this catches any now()-style drift.
const HASH_SQL = `SELECT md5(coalesce(string_agg(x, '|' ORDER BY x), '')) FROM (
  SELECT 'mr|'||job||'|'||status||'|'||coalesce(metrics::text,'') x FROM ml_runs WHERE status='done'
  UNION ALL SELECT 'hc|'||"h3Cell"||'|'||coalesce(hour::text,'')||'|'||orders||'|'||intensity FROM hotspot_cells
  UNION ALL SELECT 'cl|'||orders||'|'||"radiusM" FROM hotspot_clusters
  UNION ALL SELECT 'df|'||scope||'|'||coalesce("hubId",'')||'|'||"tsHour"::text||'|'||predicted FROM demand_forecast
  UNION ALL SELECT 'mt|'||key||'|'||value FROM meta
) s;`;

function reset() {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['scripts/demo/reset.mjs'], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('reset failed'); process.exit(1); }
  return (Date.now() - t0) / 1000;
}
function insightHash() {
  const r = spawnSync('docker', ['compose', 'exec', '-T', 'db', 'psql', '-tA', '-U', 'skydrop',
    '-d', 'skydrop_demo', '-c', HASH_SQL], { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  return r.stdout.trim();
}

const t1 = reset(); const h1 = insightHash();
const t2 = reset(); const h2 = insightHash();

const underTime = t1 < 60 && t2 < 60;
const sameHash = h1 === h2;
console.log(`\nAC1 reset < 60s:        ${underTime ? 'PASS' : 'FAIL'}  (${t1.toFixed(1)}s, ${t2.toFixed(1)}s)`);
console.log(`AC2 insights identical: ${sameHash ? 'PASS' : 'FAIL'}  (${h1} vs ${h2})`);
process.exit(underTime && sameHash ? 0 : 1);
