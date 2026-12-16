import { cellToLatLng } from 'h3-js';
import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';
import { AppError } from '../lib/errors.js';

// All SkyDrop data is synthetic (CLAUDE.md) — every insights response says so.
const DATA_SOURCE = 'simulated';
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** 5-minute Redis cache keyed by the full query string. Best-effort: a Redis
 * outage just means we compute every time. */
export async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch { /* ignore */ }
  const val = await fn();
  try { await redis.set(key, JSON.stringify(val), 'EX', 300); } catch { /* ignore */ }
  return val;
}

async function latestRun(job: string): Promise<{ metrics: Record<string, unknown>; generatedAt: Date } | null> {
  const rows = await prisma.$queryRawUnsafe<{ metrics: Record<string, unknown>; finishedAt: Date }[]>(
    `SELECT metrics, "finishedAt" FROM ml_runs WHERE job='${job}' AND status='done' ORDER BY id DESC LIMIT 1`);
  if (!rows.length) return null;
  return { metrics: rows[0].metrics ?? {}, generatedAt: rows[0].finishedAt };
}

export async function hotspots(q: { date_from?: string; date_to?: string; hour?: number; hub_id?: string }) {
  const to = q.date_to ? new Date(q.date_to) : new Date();
  const from = q.date_from ? new Date(q.date_from) : new Date(to.getTime() - 30 * 86400_000);
  if ((to.getTime() - from.getTime()) / 86400_000 > 180) {
    throw new AppError(422, 'RANGE_TOO_LONG', 'Date range may not exceed 180 days');
  }
  const run = await latestRun('hotspots');
  if (!run) throw new AppError(404, 'NO_FORECAST_YET', 'No hotspot run yet');

  const hourClause = q.hour === undefined ? 'hour IS NULL' : `hour = ${q.hour}`;
  const cells = await prisma.$queryRawUnsafe<{ h3Cell: string; orders: number; intensity: number }[]>(
    `SELECT "h3Cell", orders, intensity FROM hotspot_cells WHERE ${hourClause} ORDER BY orders DESC`);
  const clusters = await prisma.$queryRawUnsafe<{ id: number; lat: number; lng: number; radiusM: number; orders: number }[]>(
    `SELECT id::int AS id, ST_Y(center::geometry) AS lat, ST_X(center::geometry) AS lng, "radiusM", orders
     FROM hotspot_clusters ORDER BY orders DESC`);
  const topAreas = (run.metrics.top_areas as { area: string; orders: number; share_pct: number }[] | undefined) ?? [];

  return {
    data_source: DATA_SOURCE,
    generated_at: run.generatedAt,
    resolution: 8,
    cells: cells.map((c) => {
      const [lat, lng] = cellToLatLng(c.h3Cell);
      return { h3: c.h3Cell, center: { lat, lng }, orders: c.orders, intensity: c.intensity };
    }),
    top_areas: topAreas.map((a, i) => ({ rank: i + 1, name: a.area, orders: a.orders, share_pct: a.share_pct })),
    clusters: clusters.map((c) => ({ id: c.id, center: { lat: c.lat, lng: c.lng }, radius_m: c.radiusM, orders: c.orders })),
  };
}

export async function demandForecast(q: { scope: 'city' | 'hub'; hub_id?: string; from?: string; to?: string }) {
  if (q.scope === 'hub' && !q.hub_id) throw new AppError(422, 'HUB_ID_REQUIRED', 'hub_id is required for scope=hub');
  const from = q.from ? new Date(q.from) : new Date();
  const to = q.to ? new Date(q.to) : new Date(from.getTime() + 7 * 86400_000);
  if ((to.getTime() - from.getTime()) / 86400_000 > 7.001) {
    throw new AppError(422, 'RANGE_TOO_LONG', 'Forecast range may not exceed 7 days');
  }
  const hubClause = q.scope === 'hub' ? `"hubId" = '${q.hub_id}'` : '"hubId" IS NULL';
  const rows = await prisma.$queryRawUnsafe<{ tsHour: Date; predicted: number; lower: number; upper: number }[]>(
    `SELECT "tsHour", predicted, lower, upper FROM demand_forecast
     WHERE scope='${q.scope}'::"ForecastScope" AND ${hubClause}
       AND "tsHour" >= $1 AND "tsHour" <= $2 ORDER BY "tsHour"`, from, to);
  if (!rows.length) throw new AppError(404, 'NO_FORECAST_YET', 'No demand forecast yet');

  // actual orders per IST hour for past hours (null in the future)
  const hubFilter = q.scope === 'hub' ? `AND "hubId" = '${q.hub_id}'` : '';
  const actuals = await prisma.$queryRawUnsafe<{ h: Date; n: number }[]>(
    `SELECT date_trunc('hour', "createdAt" AT TIME ZONE 'Asia/Kolkata') AS h, count(*)::int AS n
     FROM orders WHERE "createdAt" >= $1 AND "createdAt" <= $2 ${hubFilter}
     GROUP BY 1`, from, to);
  const actualBy = new Map(actuals.map((a) => [new Date(a.h).getTime(), a.n]));

  const run = await latestRun('demand');
  const ev = (run?.metrics.eval as Record<string, unknown>) ?? {};
  const series = rows.map((r) => ({
    ts: r.tsHour, predicted: round1(r.predicted), lower: round1(r.lower), upper: round1(r.upper),
    actual: actualBy.get(hourKeyIST(r.tsHour)) ?? null,
  }));

  // The weekday x hour heatmap is the typical pattern, so it spans the whole
  // forecast horizon for this scope — not just the (1-2 day) series window.
  const heatRows = await prisma.$queryRawUnsafe<{ tsHour: Date; predicted: number }[]>(
    `SELECT "tsHour", predicted FROM demand_forecast
     WHERE scope='${q.scope}'::"ForecastScope" AND ${hubClause} ORDER BY "tsHour"`);

  return {
    data_source: DATA_SOURCE,
    model: (run?.metrics.model_version as string) ?? 'lgbm_hourly_v1',
    metrics: ev,
    series,
    heatmap: heatmap(heatRows.length ? heatRows : rows),
  };
}

export async function staffing(q: { date: string; hub_id?: string }) {
  const run = await latestRun('demand');
  const all = run?.metrics.staffing as Record<string, { block_start: string; orders: number; drones: number; operators: number }[]> | undefined;
  if (!all) throw new AppError(404, 'NO_FORECAST_YET', 'No staffing suggestion yet');
  const key = q.hub_id ? `hub:${q.hub_id}` : 'city:ahmedabad';
  const blocks = (all[key] ?? [])
    .filter((b) => b.block_start.slice(0, 10) === q.date)
    .map((b) => {
      const h = Number(b.block_start.slice(11, 13)); // block_start is written in IST already
      return {
        from: `${String(h).padStart(2, '0')}:00`,
        to: `${String((h + 4) % 24).padStart(2, '0')}:00`,
        forecast_orders: Math.round(b.orders),
        suggested_drones: b.drones,
        suggested_operators: b.operators,
      };
    });
  return { date: q.date, data_source: DATA_SOURCE, blocks };
}

// --- helpers ---
const round1 = (x: number) => Math.round(x * 10) / 10;
// ts is tz-aware; getTime() of the hour floored to IST matches the actual buckets.
function hourKeyIST(ts: Date): number {
  const d = new Date(ts);
  d.setMinutes(0, 0, 0);
  return d.getTime();
}

function heatmap(rows: { tsHour: Date; predicted: number }[]) {
  const sum = Array.from({ length: 7 }, () => new Array(24).fill(0));
  const cnt = Array.from({ length: 7 }, () => new Array(24).fill(0));
  for (const r of rows) {
    const ist = new Date(new Date(r.tsHour).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const dow = (ist.getDay() + 6) % 7; // Mon=0, in IST (matches the hour below)
    const hr = ist.getHours();
    sum[dow][hr] += r.predicted; cnt[dow][hr] += 1;
  }
  const avg = sum.map((row, i) => row.map((v, h) => (cnt[i][h] ? v / cnt[i][h] : 0)));
  const max = Math.max(1, ...avg.flat());
  return { rows: DOW, cols: Array.from({ length: 24 }, (_, i) => i), values: avg.map((row) => row.map((v) => round1(v / max))) };
}
