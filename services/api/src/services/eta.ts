import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { prisma } from '../lib/prisma.js';
import { publish, onEvent } from '../lib/events.js';
import { logger } from '../lib/logger.js';

type Row = {
  total_min: number;
  p50: number;
  p90: number;
  baseline: number | null;
  date: string;
  hub_id: string;
  jumps?: number;
  pack_min?: number;
  wait_min?: number;
  travel_min?: number;
  handover_min?: number;
};
let history: Row[] | undefined;
function testSet() {
  if (!history) {
    const path = resolve(process.cwd(), 'prisma/eta-holdout.json');
    history = Object.values(JSON.parse(readFileSync(path, 'utf8'))) as Row[];
  }
  return history;
}

export async function etaAccuracy(from: string, to: string, hub: string, mode: string) {
  const rows: Row[] =
    mode && mode !== 'bike'
      ? []
      : testSet().filter(
          (r) => (!from || r.date >= from) && (!to || r.date <= to) && (!hub || r.hub_id === hub),
        );
  const live = await prisma.$queryRaw<Row[]>`
    SELECT to_char(o."createdAt" AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD') AS date,
      o."hubId" AS hub_id, (extract(epoch FROM o."deliveredAt"-o."createdAt")/60)::float8 AS total_min,
      o."promiseP50Min" AS p50, (extract(epoch FROM o."promiseBy"-o."createdAt")/60)::float8 AS p90,
      null::float8 AS baseline,
      (SELECT count(*)::int FROM audit_log a WHERE a."entityId"=o.id AND a.action='eta_jump') AS jumps
    FROM orders o WHERE o.status='delivered' AND o."deliveredAt" IS NOT NULL AND o."promiseBy" IS NOT NULL
      AND o."promiseP50Min" IS NOT NULL AND o.notes IS DISTINCT FROM 'simulated'
      AND (${hub}='' OR o."hubId"=${hub}) AND (${mode}='' OR o.mode::text=${mode})
      AND (${from}='' OR (o."createdAt" AT TIME ZONE 'Asia/Kolkata')::date >= NULLIF(${from},'')::date)
      AND (${to}='' OR (o."createdAt" AT TIME ZONE 'Asia/Kolkata')::date <= NULLIF(${to},'')::date)`;
  rows.push(...live);
  const mean = (xs: number[]) =>
    xs.length ? Number((xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)) : null;
  const metric = (data: Row[]) => ({
    mae_min: mean(data.map((r) => Math.abs(r.total_min - r.p50))),
    within_promise_pct: mean(data.map((r) => (r.total_min <= r.p90 ? 100 : 0))),
  });
  const baseline = rows.filter((r) => r.baseline != null);
  const grouped = new Map<string, Row[]>();
  for (const row of rows) {
    if (!grouped.has(row.date)) grouped.set(row.date, []);
    grouped.get(row.date)!.push(row);
  }
  return {
    data_source: 'simulated',
    model_version: 'eta_legs_v1',
    count: rows.length,
    ...metric(rows),
    eta_jumps_per_order: mean(live.map((r) => r.jumps ?? 0)),
    baseline: {
      name: 'hub_hour_average',
      count: baseline.length,
      mae_min: mean(baseline.map((r) => Math.abs(r.total_min - r.baseline!))),
      within_promise_pct: mean(baseline.map((r) => (r.total_min <= r.baseline! ? 100 : 0))),
    },
    series: [...grouped.keys()].sort().map((date) => ({ date, ...metric(grouped.get(date)!) })),
    by_leg_mae: Object.fromEntries(
      (['pack_min', 'wait_min', 'travel_min', 'handover_min'] as const).map((k) => [
        k.slice(0, -4),
        mean(baseline.map((r) => r[k]!)),
      ]),
    ),
  };
}

const last = new Map<string, { at: number; arrival: number }>();
async function refresh(orderId: string, seconds?: number) {
  const now = Date.now();
  const previous = last.get(orderId);
  if (seconds != null && previous && now - previous.at < 60000) return;
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (
    !order?.promiseP50Min ||
    ['failed', 'delivered', 'cancelled', 'arrived', 'on_hold'].includes(order.status)
  ) {
    last.delete(orderId);
    return;
  }
  const elapsed = (now - order.createdAt.getTime()) / 60000;
  const travel = Math.max(1, order.promiseP50Min - 4);
  const floor =
    order.status === 'ready' ? travel : order.status === 'packing' ? travel + 1 : travel + 2;
  const mid =
    seconds != null
      ? Math.ceil(seconds / 60)
      : Math.ceil(Math.max(floor, order.promiseP50Min - elapsed));
  const arrival = now + mid * 60000;
  last.set(orderId, { at: now, arrival });
  const jump = previous && Math.abs(arrival - previous.arrival) > 300000;
  if (jump)
    await prisma.auditLog.create({
      data: { entity: 'order', entityId: orderId, action: 'eta_jump', payload: { arrival } },
    });
  const width =
    seconds == null ? Math.max(1, (order.promiseP90Min ?? mid + 2) - order.promiseP50Min) : 1;
  await publish('order:' + orderId, {
    type: 'eta_update',
    mode: order.mode,
    order_id: orderId,
    eta_range_min: [Math.max(0, mid - width), mid + width],
    eta_p50_min: mid,
    promise_by: order.promiseBy,
    source: order.etaSource,
  });
}
export function startEtaUpdates() {
  return onEvent((channel, m) => {
    if (!channel.startsWith('order:')) return;
    const seconds = m.type === 'telemetry' && typeof m.eta_s === 'number' ? m.eta_s : undefined;
    if (m.type !== 'order_status' && seconds == null) return;
    void refresh(channel.slice(6), seconds).catch(() => logger.warn('ETA refresh failed'));
  });
}
