import { kiteBlocks } from './kite.js';
import { coldBoxMissing } from './coldChain.js';
import { lineString, type LatLng } from './airspace.js';
import { canFly, modes } from './opsDashboard.js';
import { chargeIdleDrones, chooseDrone, routeFor } from './droneChoice.js';
import { startGround } from './ground.js';
import { logger } from '../lib/logger.js';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { newId } from '../lib/ids.js';
import { publish } from '../lib/events.js';
import { simClient, type SimDriver } from '../lib/simClient.js';
import { publishHubOrder } from './hubEvents.js';
import { isHoldActiveForHub } from './safety.js';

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
  // Tell the hub tablet immediately (S3-BE-03), whether or not it auto-accepts.
  await publishHubOrder('new', orderId);
  const hub = await prisma.hub.findUnique({ where: { id: order.hubId } });
  if (!hub?.autoAccept) return;

  await resumeDispatch(orderId);
}

export async function resumeDispatch(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || !(await prisma.hub.findUnique({ where: { id: order.hubId } }))?.autoAccept) return;
  const steps = [
    ['paid','accepted',config.DISPATCH_ACCEPT_S],
    ['accepted','packing',config.DISPATCH_PACK_S],
    ['packing','ready',0],
  ] as const;
  let state = order.status;
  for (const [from,status,seconds] of steps) {
    if (state !== from) continue;
    if (seconds) await delay(seconds);
    if (status === 'packing') {
      const { checkRx } = await import('./rxGate.js');
      const items = await prisma.orderItem.findMany({ where: { orderId } });
      await checkRx(order.userId, order.hubId, order.prescriptionFileId, items, orderId);
    }
    // S8-FE-05: a person confirms the cold box; the simulated timeline stops here until then.
    if (status === 'ready' && await coldBoxMissing(orderId)) return;
    const advanced = await prisma.order.updateMany({ where: { id: orderId, status: from },
      data: { status, ...(status === 'accepted' ? { acceptedAt: new Date() } : {}) } });
    if (!advanced.count) return;
    await prisma.orderEvent.create({ data: { orderId, status, actorType: 'system' } });
    await publish('order:' + orderId, { type: 'order_status', order_id: orderId, status, at: new Date().toISOString() });
    state = status;
  }
  await delay(config.DISPATCH_LOAD_S);
  await assignAndFly(orderId);
}

interface PointRow { lat: number; lng: number }

async function assignAndFly(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== 'ready') {
    const stale = queue.indexOf(orderId);
    if (stale >= 0) queue.splice(stale, 1);
    return;
  }

  if (order.paymentStatus !== 'paid') return;
  if (order.mode === 'bike' || order.mode === 'walk') return startGround(orderId);
  if (!(await modes()).drones_enabled) {
    await prisma.order.updateMany({where:{id:orderId,status:'ready'},data:{mode:'bike'}});
    return startGround(orderId);
  }
  // S7-BE-02: inside the kite window this order goes by bike.
  const kite = await kiteBlocks(order.dropPointId);
  if (kite || !(await routeFor(order.hubId, order.dropPointId, order.totalWeightG))) {
    await prisma.order.update({ where: { id: orderId }, data: { mode: 'bike' } });
    await prisma.orderEvent.create({ data: { orderId, status: 'ready', actorType: 'system',
      note: kite ? 'kite season: sent by bike' : 'no safe drone route: sent by bike' } });
    return startGround(orderId);
  }
  // S5-BE-01: no new take-offs while a safety hold covers this hub. Keep the order
  // queued; it flies once the hold clears (the cart already blocks ordering in a
  // city hold).
  if (await isHoldActiveForHub(order.hubId)) {
    if (!queue.includes(orderId)) {
      if (order.priority) queue.unshift(orderId);
      else queue.push(orderId);
    }
    await prisma.orderEvent.create({
      data: { orderId, status: 'ready', actorType: 'system', note: 'held: safety hold active, take-off paused' },
    });
    return;
  }

  const flightId = newId('flt');
  const assigned = await prisma.$transaction(async (tx) => {
    if (!(await canFly(tx))) return false;
    const ready = await tx.$queryRaw<unknown[]>`SELECT id FROM orders WHERE id=${orderId} AND status='ready' FOR UPDATE`;
    if (!ready.length || await tx.flight.findFirst({ where: { orderId, status: { in: ['planned','in_progress'] } } })) return false;
    const choice = await chooseDrone(order.hubId, order.dropPointId, order.totalWeightG, tx, true);
    if (!choice.drone) return null;
    const droneId = choice.drone.id;
    const battery = choice.drone;

    const [hub] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM hubs WHERE id=$1`, order.hubId);
    const [drop] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM drop_points WHERE id=$1`, order.dropPointId);
    const distanceKm = choice.distanceM / 1000;
    const plannedS = Math.round(choice.distanceM / 15 + 19 + 30); // cruise + takeoff + lowering

    await tx.$executeRawUnsafe(
      `INSERT INTO flights (id,"orderId","droneId",route,"returnRoute","distanceKm","plannedDurationS","cruiseAltM",status,phase,"startedAt","createdAt")
       VALUES ($1,$2,$3,
         ST_GeogFromText($4), ST_GeogFromText($5), $6, $7, 55, 'in_progress','takeoff', now(), now())`,
      flightId, orderId, droneId,
      lineString(choice.path!), lineString([...choice.path!].reverse()),
      distanceKm, plannedS,
    );
    await tx.$executeRawUnsafe(
      `UPDATE drones SET status='in_flight_out', "flightsCount"="flightsCount"+1, "updatedAt"=now() WHERE id=$1`, droneId);

    await tx.order.update({ where: { id: orderId }, data: { status: 'in_flight', loadedAt: new Date() } });
    await tx.orderEvent.create({ data: { orderId, status: 'in_flight', actorType: 'system' } });
    return { droneId, hub, drop, battery, path: choice.path! };
  });

  if (assigned === false) return;
  const queued = queue.indexOf(orderId);
  if (assigned && queued >= 0) queue.splice(queued, 1);
  if (!assigned) {
    if (queue.includes(orderId)) return;
    // Queue it (priority orders to the front) and wait for a drone to free up.
    if (!queue.includes(orderId)) {
      if (order.priority) queue.unshift(orderId);
      else queue.push(orderId);
    }
    await prisma.orderEvent.create({
      data: { orderId, status: 'ready', actorType: 'system', note: 'queued: NO_DRONE_WITH_ENOUGH_BATTERY' },
    });
    return;
  }

  await publish('order:' + orderId,{ type: 'order_status', status: 'in_flight', order_id: orderId });
  await driver.startFlight({
    flight_id: flightId,
    drone_id: assigned.droneId,
    start: { lat: assigned.hub.lat, lng: assigned.hub.lng },
    ...waypoints(assigned.path),
    cruise_speed_mps: 15,
    lower_seconds: 30,
    ...flightPower(assigned.battery, order.totalWeightG),
  });
}

// --- Manual hub-staff flow (S3-BE-02) --------------------------------------
// Assign a drone at accept: reserve an idle drone (battery >= min) by marking it
// 'assigned' and creating a planned flight that links order <-> drone. Returns
// the drone, or null when none is free (caller returns a queue_reason).
export async function assignDroneAtAccept(
  orderId: string,
  hubId: string,
  dropPointId: string,
  payloadG: number,
): Promise<{ id: string; name: string; battery_pct: number } | null> {
  if (await kiteBlocks(dropPointId)) return null;
  const flightId = newId('flt');
  return prisma.$transaction(async (tx) => {
    if (!(await canFly(tx))) return null;
    const choice = await chooseDrone(hubId, dropPointId, payloadG, tx, true);
    if (!choice.drone) return null;
    const drone = choice.drone;
    const distanceKm = choice.distanceM / 1000;
    const plannedS = Math.round(choice.distanceM / 15 + 19 + 30);
    await tx.$executeRawUnsafe(
      `INSERT INTO flights (id,"orderId","droneId",route,"returnRoute","distanceKm","plannedDurationS","cruiseAltM",status,phase,"createdAt")
       VALUES ($1,$2,$3, ST_GeogFromText($4), ST_GeogFromText($5), $6, $7, 55, 'planned','assigned', now())`,
      flightId, orderId, drone.id,
      lineString(choice.path!), lineString([...choice.path!].reverse()),
      distanceKm, plannedS,
    );
    await tx.$executeRawUnsafe(`UPDATE drones SET status='assigned', "updatedAt"=now() WHERE id=$1`, drone.id);
    return { id: drone.id, name: drone.name, battery_pct: drone.batteryPct };
  });
}

// Release a drone assigned at accept (order rejected before loading).
export async function releaseAssignedDrone(orderId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const flights = await tx.$queryRawUnsafe<{ id: string; droneId: string }[]>(
      `SELECT id, "droneId" FROM flights WHERE "orderId"=$1 AND status='planned'`, orderId);
    for (const f of flights) {
      await tx.$executeRawUnsafe(`UPDATE drones SET status='idle', "updatedAt"=now() WHERE id=$1 AND status='assigned'`, f.droneId);
      await tx.$executeRawUnsafe(`UPDATE flights SET status='aborted', "abortReason"='order rejected', "endedAt"=now() WHERE id=$1`, f.id);
    }
  });
}

// Launch the planned flight at loaded: flip the flight to in_progress, send the
// drone out, move the order to in_flight, and start the sim. Returns the flight
// block for the response. The order_event (hub_staff) is written by the caller.
export async function launchAssignedFlight(orderId: string, droneId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || await isHoldActiveForHub(order.hubId) || await kiteBlocks(order.dropPointId)) return null;
  const route = await routeFor(order.hubId, order.dropPointId, order.totalWeightG);
  if (!route) return null;
  const launched = await prisma.$transaction(async (tx) => {
    if (!(await canFly(tx))) return null;
    const ready = await tx.$queryRaw<unknown[]>`SELECT id FROM orders WHERE id=${orderId} AND status='ready' FOR UPDATE`;
    if (!ready.length) return null;
    const [f] = await tx.$queryRawUnsafe<{ id: string; plannedDurationS: number }[]>(
      `SELECT id, "plannedDurationS" FROM flights WHERE "orderId"=$1 AND "droneId"=$2 AND status='planned' ORDER BY "createdAt" DESC LIMIT 1`,
      orderId, droneId);
    if (!f) return null;
    const [hub] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(h.location::geometry) AS lat, ST_X(h.location::geometry) AS lng FROM hubs h JOIN orders o ON o."hubId"=h.id WHERE o.id=$1`, orderId);
    const [drop] = await tx.$queryRawUnsafe<PointRow[]>(
      `SELECT ST_Y(d.location::geometry) AS lat, ST_X(d.location::geometry) AS lng FROM drop_points d JOIN orders o ON o."dropPointId"=d.id WHERE o.id=$1`, orderId);
    await tx.$executeRawUnsafe(
      `UPDATE flights SET status='in_progress', phase='takeoff', "startedAt"=now(),
         route=ST_GeogFromText($2), "returnRoute"=ST_GeogFromText($3), "distanceKm"=$4 WHERE id=$1`,
      f.id, lineString(route.points), lineString([...route.points].reverse()), route.distanceM / 1000);
    await tx.$executeRawUnsafe(
      `UPDATE drones SET status='in_flight_out', "flightsCount"="flightsCount"+1, "updatedAt"=now() WHERE id=$1`, droneId);
    await tx.order.update({ where: { id: orderId }, data: { status: 'in_flight', loadedAt: new Date() } });
    const d = await tx.drone.findUniqueOrThrow({ where: { id: droneId } });
    const battery = { batteryPct: Number(d.batteryPct), batteryWh: Number(d.batteryWh ?? 300), rangeKm: Number(d.rangeKm) };
    return { battery, flightId: f.id, plannedS: f.plannedDurationS, hub, drop };
  });
  if (!launched) return null;

  await driver.startFlight({
    flight_id: launched.flightId,
    drone_id: droneId,
    start: { lat: launched.hub.lat, lng: launched.hub.lng },
    ...waypoints(route.points),
    cruise_speed_mps: 15,
    lower_seconds: 30,
    ...flightPower(launched.battery, order.totalWeightG),
  });
  await publish(`order:${orderId}`, { type: 'order_status', order_id: orderId, status: 'in_flight', at: new Date().toISOString() });
  const etaAt = new Date(Date.now() + (launched.plannedS ?? 0) * 1000).toISOString();
  return {
    id: launched.flightId,
    eta_at: etaAt,
    route: { type: 'LineString', coordinates: route.points.map((p) => [p.lng, p.lat]) },
  };
}

// Called when a drone becomes idle again (from telemetry ingest): start the
// next queued order, priority first (FIFO within a priority class).
export async function pumpQueue(): Promise<void> {
  for (const orderId of [...queue]) await assignAndFly(orderId);
}

// The path after take-off, and the same path home.
function waypoints(path: LatLng[]) {
  const at = (p: LatLng) => ({ lat: p.lat, lng: p.lng, alt_m: 55 });
  return { waypoints: path.slice(1).map(at), return_waypoints: [...path].reverse().slice(1).map(at) };
}

// What the simulator needs to model this flight's battery.
function flightPower(d: { batteryPct: number; batteryWh: number; rangeKm: number }, payloadG: number) {
  return { battery_pct: d.batteryPct, battery_wh: d.batteryWh, range_km: d.rangeKm, payload_kg: payloadG / 1000 };
}

export function queueDepth(): number {
  return queue.length;
}


// Rebuild queued work from Postgres, including manual hubs once packing is complete.
export async function recoverDispatch() {
  const orders = await prisma.order.findMany({
    where: { paymentStatus: 'paid', hub: { isActive: true }, OR: [
      { status: 'ready', mode: { in: ['walk','bike'] } },
      { status: { in: ['paid','accepted','packing','ready'] }, hub: { autoAccept: true } },
    ] },
    select: { id: true, status: true, mode: true, hubId: true, updatedAt: true },
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
  });
  for (const order of orders) {
    try {
      if (order.status !== 'ready') {
        if (Date.now()-order.updatedAt.getTime() < 1000*Math.max(30,config.DISPATCH_PACK_S,config.DISPATCH_ACCEPT_S)) continue;
        void resumeDispatch(order.id).catch(err => logger.error({ err }, 'Dispatch recovery failed'));
      } else if (order.mode === 'bike' || order.mode === 'walk') {
        await startGround(order.id);
      } else if (Date.now()-order.updatedAt.getTime() >= config.DISPATCH_LOAD_S*1000 && !await isHoldActiveForHub(order.hubId)) {
        await assignAndFly(order.id);
      }
    } catch (err) { logger.error({ err }, 'Failed to recover queued dispatch'); }
  }
}

export function startRecovery() {
  let last = Date.now();
  const sweep = async () => {
    try {
      await chargeIdleDrones((Date.now() - last) / 1000);
      last = Date.now();
      await pumpQueue();
      await recoverDispatch();
    }
    catch (err) { logger.error({ err }, 'Dispatch sweep failed'); }
    finally { setTimeout(sweep, 30000).unref(); }
  };
  void sweep();
}
