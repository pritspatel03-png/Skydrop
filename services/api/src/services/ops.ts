import { suggestedAction } from './risk.js';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';
import { AppError } from '../lib/errors.js';

const ORDER_STATUSES = new Set([
  'placed', 'paid', 'accepted', 'packing', 'ready', 'in_flight', 'arrived', 'delivered', 'cancelled', 'failed', 'on_hold',
]);
const IN_FLIGHT_DRONE = ['assigned', 'loading', 'in_flight_out', 'delivering', 'returning', 'autonomous_in_flight', 'autonomous_returning'];

export async function fleetDrones(hubId?: string) {
  const where = hubId ? Prisma.sql`WHERE d."hubId" = ${hubId}` : Prisma.empty;
  const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
    SELECT d.id, d.name, d."hubId" AS hub_id, d.status, d."batteryPct" AS battery_pct,
           ST_Y(d."lastLocation"::geometry) AS lat, ST_X(d."lastLocation"::geometry) AS lng,
           d."lastAltM" AS alt_m, d."maxPayloadG" AS max_payload_g, d."rangeKm" AS range_km,
           d."nextMaintenanceDueAt" AS next_maintenance_due_at, d.health,
           f.id AS current_flight_id, f."orderId" AS current_order_id,
           (SELECT count(*)::int FROM flights ff WHERE ff."droneId" = d.id
              AND ff."createdAt" AT TIME ZONE 'Asia/Kolkata' >= (now() AT TIME ZONE 'Asia/Kolkata')::date) AS flights_today
    FROM drones d
    LEFT JOIN flights f ON f."droneId" = d.id AND f.status = 'in_progress'
    ${where}
    ORDER BY d.id`;
  return {
    items: rows.map((r) => ({
      id: r.id, name: r.name, hub_id: r.hub_id, status: r.status,
      battery_pct: r.battery_pct != null ? Number(r.battery_pct) : null,
      location: r.lat != null ? { lat: Number(r.lat), lng: Number(r.lng) } : null,
      alt_m: r.alt_m != null ? Number(r.alt_m) : null,
      current_flight_id: r.current_flight_id ?? null,
      current_order_id: r.current_order_id ?? null,
      max_payload_g: r.max_payload_g, range_km: r.range_km != null ? Number(r.range_km) : null,
      flights_today: r.flights_today, next_maintenance_due_at: r.next_maintenance_due_at, health: r.health,
    })),
  };
}

export async function fleetFlights(active: boolean, hubId?: string) {
  const conds: Prisma.Sql[] = [active ? Prisma.sql`f.status = 'in_progress'` : Prisma.sql`TRUE`];
  if (hubId) conds.push(Prisma.sql`o."hubId" = ${hubId}`);
  const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
    SELECT f.id, f."orderId" AS order_id, f."droneId" AS drone_id, f.phase,
           ST_AsGeoJSON(f.route) AS route, f."startedAt" AS started_at, f."distanceKm" AS distance_km,
           (f."startedAt" + make_interval(secs => f."plannedDurationS")) AS eta_at
    FROM flights f JOIN orders o ON o.id = f."orderId"
    WHERE ${Prisma.join(conds, ' AND ')}
    ORDER BY f."startedAt" DESC NULLS LAST`;
  return {
    items: rows.map((r) => ({
      id: r.id, order_id: r.order_id, drone_id: r.drone_id, phase: r.phase,
      route: r.route ? JSON.parse(r.route as string) : null,
      started_at: r.started_at, eta_at: r.eta_at,
      distance_km: r.distance_km != null ? Number(r.distance_km) : null,
    })),
  };
}

export async function opsOrders(opts: {
  status?: string; hubId?: string; from?: string; to?: string; q?: string; limit: number; cursor?: string;
}) {
  const conds: Prisma.Sql[] = [Prisma.sql`TRUE`];
  if (opts.status) {
    const statuses = opts.status.split(',').map((s) => s.trim()).filter(Boolean);
    for (const s of statuses) if (!ORDER_STATUSES.has(s)) throw new AppError(400, 'INVALID_STATUS', `Unknown status ${s}`);
    conds.push(Prisma.sql`o.status IN (${Prisma.join(statuses.map((s) => Prisma.sql`${s}::"OrderStatus"`))})`);
  }
  if (opts.hubId) conds.push(Prisma.sql`o."hubId" = ${opts.hubId}`);
  if (opts.from) conds.push(Prisma.sql`o."createdAt" >= ${new Date(opts.from)}`);
  if (opts.to) conds.push(Prisma.sql`o."createdAt" <= ${new Date(opts.to)}`);
  if (opts.q) {
    const q = opts.q.trim();
    conds.push(Prisma.sql`(o.id = ${q} OR u.phone LIKE ${'%' + q})`);
  }
  if (opts.cursor) conds.push(Prisma.sql`o."createdAt" < (SELECT "createdAt" FROM orders WHERE id = ${opts.cursor})`);
  const where = Prisma.join(conds, ' AND ');

  const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
    SELECT o.id, o."createdAt" AS created_at, o.status, o.mode, o.priority, o."hubId" AS hub_id,
           h.name AS hub_name, dp.name AS drop_point_name, o."totalWeightG" AS total_weight_g,
           o."holdReason" AS hold_reason,
           o."riskLevel" AS risk_level, o."riskReasons" AS risk_reasons, o."paymentMethod" AS payment_method,
           right(u.phone, 4) AS phone_last4,
           NOT EXISTS (SELECT 1 FROM orders p WHERE p."userId" = o."userId" AND p."createdAt" < o."createdAt") AS new_user,
           f."droneId" AS drone_id,
           (f."startedAt" + make_interval(secs => f."plannedDurationS")) AS eta_at,
           EXTRACT(EPOCH FROM (now() - o."createdAt"))/60 AS age_min
    FROM orders o
    JOIN hubs h ON h.id = o."hubId"
    JOIN drop_points dp ON dp.id = o."dropPointId"
    JOIN users u ON u.id = o."userId"
    LEFT JOIN flights f ON f."orderId" = o.id AND f.status = 'in_progress'
    WHERE ${where}
    ORDER BY o."createdAt" DESC
    LIMIT ${opts.limit + 1}`;

  const countRows = await prisma.$queryRaw<{ status: string; n: bigint }[]>`
    SELECT o.status, count(*)::bigint AS n FROM orders o JOIN users u ON u.id = o."userId"
    WHERE ${where} GROUP BY o.status`;
  const counts_by_status: Record<string, number> = {};
  for (const c of countRows) counts_by_status[c.status] = Number(c.n);

  const hasMore = rows.length > opts.limit;
  const page = rows.slice(0, opts.limit);
  return {
    items: page.map((r) => ({
      id: r.id, created_at: r.created_at, status: r.status, priority: r.priority, hub_id: r.hub_id,
      hub_name: r.hub_name, drop_point_name: r.drop_point_name, total_weight_g: r.total_weight_g,
      mode: r.mode, drone_id: r.drone_id ?? null, eta_at: r.eta_at ?? null, age_min: Math.round(Number(r.age_min)), hold_reason: r.hold_reason,
      payment_method: r.payment_method, phone_last4: r.phone_last4, new_user: r.new_user,
      risk_level: r.risk_level, risk_confirmed: ((r.risk_reasons as string[]) ?? []).includes('CONFIRMED'),
      suggested_action: suggestedAction(r.risk_level as string | null, (r.risk_reasons as string[]) ?? []),
    })),
    next_cursor: hasMore ? (page[page.length - 1].id as string) : null,
    counts_by_status,
  };
}

export async function kpis(date: string | undefined, hubId?: string) {
  const key = `kpis:${date ?? 'today'}:${hubId ?? 'all'}`;
  const cached = await redis.get(key).catch(() => null);
  if (cached) return JSON.parse(cached);

  const dayFilter = date
    ? Prisma.sql`o."createdAt" AT TIME ZONE 'Asia/Kolkata' >= ${date}::date AND o."createdAt" AT TIME ZONE 'Asia/Kolkata' < (${date}::date + 1)`
    : Prisma.sql`(o."createdAt" AT TIME ZONE 'Asia/Kolkata')::date = (now() AT TIME ZONE 'Asia/Kolkata')::date`;
  const hubFilter = hubId ? Prisma.sql`AND o."hubId" = ${hubId}` : Prisma.empty;

  const [agg] = await prisma.$queryRaw<Record<string, unknown>[]>`
    SELECT
      count(*)::int AS orders_total,
      count(*) FILTER (WHERE o.status = 'delivered')::int AS delivered,
      count(*) FILTER (WHERE o.status = 'cancelled')::int AS cancelled,
      count(*) FILTER (WHERE o.status = 'on_hold')::int AS orders_on_hold,
      avg(EXTRACT(EPOCH FROM (o."deliveredAt" - o."createdAt"))/60) FILTER (WHERE o.status='delivered') AS avg_delivery_min,
      percentile_cont(0.9) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (o."deliveredAt" - o."createdAt"))/60)
        FILTER (WHERE o.status='delivered') AS p90_delivery_min,
      count(*) FILTER (WHERE o.status='delivered'
        AND EXTRACT(EPOCH FROM (o."deliveredAt" - o."createdAt"))/60 <= 15)::int AS on_time
    FROM orders o WHERE ${dayFilter} ${hubFilter}`;

  const droneWhere = hubId ? Prisma.sql`WHERE "hubId" = ${hubId}` : Prisma.empty;
  const [dr] = await prisma.$queryRaw<{ in_flight: number; available: number }[]>`
    SELECT count(*) FILTER (WHERE status::text = ANY(${IN_FLIGHT_DRONE}))::int AS in_flight,
           count(*) FILTER (WHERE status = 'idle')::int AS available
    FROM drones ${droneWhere}`;

  const delivered = Number(agg.delivered ?? 0);
  const result = {
    date: date ?? new Date().toISOString().slice(0, 10),
    orders_total: Number(agg.orders_total ?? 0),
    delivered,
    cancelled: Number(agg.cancelled ?? 0),
    avg_delivery_min: agg.avg_delivery_min != null ? Math.round(Number(agg.avg_delivery_min) * 10) / 10 : null,
    p90_delivery_min: agg.p90_delivery_min != null ? Math.round(Number(agg.p90_delivery_min) * 10) / 10 : null,
    on_time_pct: delivered ? Math.round((Number(agg.on_time ?? 0) / delivered) * 1000) / 10 : null,
    drones_in_flight: Number(dr?.in_flight ?? 0),
    drones_available: Number(dr?.available ?? 0),
    orders_on_hold: Number(agg.orders_on_hold ?? 0),
  };
  await redis.set(key, JSON.stringify(result), 'EX', 10).catch(() => undefined);
  return result;
}
