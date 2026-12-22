import { prisma } from '../lib/prisma.js';
import { publish } from '../lib/events.js';
import { logger } from '../lib/logger.js';
import { config } from '../lib/config.js';

// Simulated ground trips reuse the v1 in_flight status so older clients can track them.
export async function startGround(orderId: string) {
  const mode = await prisma.$transaction(async tx => {
    const [order] = await tx.$queryRaw<{ hubId: string; mode: 'bike'|'walk'; minutes: number }[]>`
      SELECT o."hubId", o.mode, o."promiseP50Min" AS minutes
      FROM orders o JOIN hubs h ON h.id=o."hubId"
      WHERE o.id=${orderId} AND o.status='ready' AND o."paymentStatus"='paid'
        AND o.mode IN ('bike','walk') AND h."isActive"
        AND NOT EXISTS (SELECT 1 FROM holds WHERE active AND type='manual'
          AND (scope='city' OR "hubId"=h.id) AND "startsAt"<=now() AND ("endsAt" IS NULL OR "endsAt">now()))
      FOR UPDATE OF o`;
    if (!order || await tx.riderAssignment.findFirst({ where: { orderId, actualDropAt: null } })) return;
    const [rider] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM riders WHERE "hubId"=${order.hubId} AND status='idle'
        AND (vehicle='walker')=${order.mode === 'walk'}
        AND ("shiftStart" IS NULL OR "shiftStart"<=now()) AND ("shiftEnd" IS NULL OR "shiftEnd">now())
      ORDER BY "deliveriesToday", id LIMIT 1
      OFFSET ${config.SOS_REQUESTS_ENABLED && order.mode === 'bike' ? 1 : 0} FOR UPDATE SKIP LOCKED`;
    if (!rider) return;
    const now = new Date();
    const plannedDropAt = new Date(now.getTime()+Math.max(1,(order.minutes ?? 10)-4)*60000);
    await tx.rider.update({ where: { id: rider.id }, data: { status: 'en_route' } });
    await tx.riderAssignment.create({ data: { orderId, riderId: rider.id, sequence: 1,
      plannedPickupAt: now, actualPickupAt: now, plannedDropAt } });
    await tx.order.update({ where: { id: orderId }, data: { status: 'in_flight', loadedAt: now } });
    await tx.orderEvent.create({ data: { orderId, status: 'in_flight', actorType: 'system', note: order.mode } });
    return order.mode;
  });
  if (mode) await publish('order:'+orderId, { type: 'order_status', order_id: orderId, mode, status: 'in_flight', at: new Date().toISOString() });
}

// Derive progress from persisted pickup and drop times so a restart cannot reset a trip.
export async function tickGround() {
  const trips = await prisma.$queryRaw<{ id: string; riderId: string; orderId: string; fraction: number;
    eta: number; lat: number; lng: number; destLat: number; destLng: number }[]>`
    SELECT a.id, a."riderId", a."orderId",
      EXTRACT(epoch FROM now()-a."actualPickupAt")::float8 /
        GREATEST(1,EXTRACT(epoch FROM a."plannedDropAt"-a."actualPickupAt")::float8) AS fraction,
      EXTRACT(epoch FROM a."plannedDropAt"-now())::float8 AS eta,
      ST_Y(h.location::geometry) lat, ST_X(h.location::geometry) lng,
      ST_Y(d.location::geometry) AS "destLat", ST_X(d.location::geometry) AS "destLng"
    FROM rider_assignments a JOIN orders o ON o.id=a."orderId"
      JOIN hubs h ON h.id=o."hubId" JOIN drop_points d ON d.id=o."dropPointId"
    WHERE a."actualDropAt" IS NULL AND a."actualPickupAt" IS NOT NULL AND a."plannedDropAt" IS NOT NULL
      AND o.status='in_flight' AND o.mode IN ('bike','walk')`;
  for (const trip of trips) {
    const { orderId, riderId } = trip;
    const now = new Date();
    if (trip.eta > 0) {
      const f = Math.max(0,Math.min(1,trip.fraction));
      await publish('order:'+orderId, { type: 'telemetry', rider_id: riderId, ts: now.toISOString(),
        lat: trip.lat+(trip.destLat-trip.lat)*f, lng: trip.lng+(trip.destLng-trip.lng)*f, eta_s: Math.ceil(trip.eta) });
      continue;
    }
    const arrived = await prisma.$transaction(async tx => {
      const changed = await tx.order.updateMany({ where: { id: orderId, status: 'in_flight' },
        data: { arrivedAt: now, status: 'arrived', lockerSlot: 'A1' } });
      if (!changed.count) return false;
      await tx.riderAssignment.update({ where: { id: trip.id }, data: { actualDropAt: now } });
      await tx.rider.update({ where: { id: riderId }, data: { status: 'idle', deliveriesToday: { increment: 1 } } });
      await tx.orderEvent.create({ data: { orderId, status: 'arrived', actorType: 'system' } });
      return true;
    });
    if (arrived) await publish('order:'+orderId, { type: 'order_status', order_id: orderId, status: 'arrived', at: now.toISOString() });
  }
}

export function startGroundClock() {
  const run = async () => {
    try { await tickGround(); }
    catch (err) { logger.error({ err }, 'Ground simulation tick failed'); }
    finally { setTimeout(run, 2000).unref(); }
  };
  void run();
}
