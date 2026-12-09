import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { newId } from '../lib/ids.js';
import { publish } from '../lib/events.js';
import { simClient, type SimDriver } from '../lib/simClient.js';

// Injectable so the order->delivered flow can be integration-tested in-process.
let driver: SimDriver = simClient;
export function setDispatchDriver(d: SimDriver) {
  driver = d;
}

const delay = (s: number) => new Promise((r) => setTimeout(r, Math.max(0, s) * 1000));

// In-memory queue of orders waiting for a free drone (priority first).
const queue: string[] = [];

export async function setOrderStatus(
  orderId: string,
  status: Prisma.OrderUpdateInput['status'],
  extra: Prisma.OrderUpdateInput = {},
  note?: string,
) {
  await prisma.order.update({ where: { id: orderId }, data: { status, ...extra } });
  await prisma.orderEvent.create({
    data: { orderId, status: status as never, actorType: 'system', note: note ?? null },
  });
  await publish(`order:${orderId}`, { type: 'order_status', order_id: orderId, status, at: new Date().toISOString() });
}

// Kick off the simulated hub-staff timeline, then assign a drone and fly.
// Returns when the order is in flight or queued. Fire-and-forget in production.
export async function onOrderPaid(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== 'paid') return;
  const hub = await prisma.hub.findUnique({ where: { id: order.hubId } });
  if (!hub?.autoAccept) return;

  await delay(config.DISPATCH_ACCEPT_S);
  await setOrderStatus(orderId, 'accepted', { acceptedAt: new Date() });
  await delay(config.DISPATCH_PACK_S);
  await setOrderStatus(orderId, 'packing');
  await setOrderStatus(orderId, 'ready');
  await delay(config.DISPATCH_LOAD_S);
  await assignAndFly(orderId);
}

interface PointRow { lat: number; lng: number }

async function assignAndFly(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== 'ready') return;

  const flightId = newId('flt');
  const assigned = await prisma.$transaction(async (tx) => {
    const drones = await tx.$queryRawUnsafe<{ id: string }[]>(
      `SELECT id FROM drones WHERE "hubId"=$1 AND status='idle' AND "batteryPct" >= $2
       ORDER BY "batteryPct" DESC LIMIT 1 FOR UPDATE SKIP LOCKED`,
      order.hubId, config.DISPATCH_MIN_BATTERY,
    );
    if (!drones.length) return null;
    const droneId = drones[0].id;

    const [hub] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM hubs WHERE id=$1`, order.hubId);
    const [drop] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM drop_points WHERE id=$1`, order.dropPointId);
    const [dist] = await tx.$queryRawUnsafe<{ m: number }[]>(
      `SELECT ST_Distance(h.location, d.location) AS m FROM hubs h, drop_points d WHERE h.id=$1 AND d.id=$2`,
      order.hubId, order.dropPointId);
    const distanceKm = Number(dist?.m ?? 0) / 1000;
    const plannedS = Math.round((Number(dist?.m ?? 0) / 15) + 19 + 30); // cruise + takeoff + lowering

    await tx.$executeRawUnsafe(
      `INSERT INTO flights (id,"orderId","droneId",route,"returnRoute","distanceKm","plannedDurationS","cruiseAltM",status,phase,"startedAt","createdAt")
       VALUES ($1,$2,$3,
         ST_GeogFromText($4), ST_GeogFromText($5), $6, $7, 55, 'in_progress','takeoff', now(), now())`,
      flightId, orderId, droneId,
      `SRID=4326;LINESTRING(${hub.lng} ${hub.lat}, ${drop.lng} ${drop.lat})`,
      `SRID=4326;LINESTRING(${drop.lng} ${drop.lat}, ${hub.lng} ${hub.lat})`,
      distanceKm, plannedS,
    );
    await tx.$executeRawUnsafe(
      `UPDATE drones SET status='in_flight_out', "flightsCount"="flightsCount"+1, "updatedAt"=now() WHERE id=$1`, droneId);

    return { droneId, hub, drop };
  });

  if (!assigned) {
    // Queue it (priority orders to the front) and wait for a drone to free up.
    if (!queue.includes(orderId)) {
      if (order.priority) queue.unshift(orderId);
      else queue.push(orderId);
    }
    await prisma.orderEvent.create({
      data: { orderId, status: 'ready', actorType: 'system', note: 'queued: no drone available' },
    });
    return;
  }

  await setOrderStatus(orderId, 'in_flight', { loadedAt: new Date() });
  await driver.startFlight({
    flight_id: flightId,
    drone_id: assigned.droneId,
    start: { lat: assigned.hub.lat, lng: assigned.hub.lng },
    waypoints: [{ lat: assigned.drop.lat, lng: assigned.drop.lng, alt_m: 55 }],
    return_waypoints: [{ lat: assigned.hub.lat, lng: assigned.hub.lng, alt_m: 55 }],
    cruise_speed_mps: 15,
    lower_seconds: 30,
  });
}

// Called when a drone becomes idle again (from telemetry ingest): start the
// next queued order, priority first (FIFO within a priority class).
export async function pumpQueue(): Promise<void> {
  if (!queue.length) return;
  const next = queue.shift()!;
  await assignAndFly(next);
}

export function queueDepth(): number {
  return queue.length;
}
