import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';
import { publish } from '../lib/events.js';
import { setOrderStatus, pumpQueue } from './dispatch.js';
import { publishDroneReturned } from './hubEvents.js';
import { startGround } from './ground.js';
import { sosTelemetry } from './sos.js';

export interface TelemetryMsg {
  flight_id: string;
  drone_id: string;
  ts: string;
  lat: number;
  lng: number;
  alt_m: number;
  heading_deg: number;
  speed_mps: number;
  battery_pct: number;
  phase: string;
  // S5-AUTO-00: a failsafe tick carries event='failsafe', a reason code and actor='system'.
  event?: string;
  reason?: string;
  actor?: string;
}

interface FlightMeta {
  orderId: string;
  hubId: string;
  dropLat: number;
  dropLng: number;
  arrived: boolean;
  returning: boolean;
  inFlight: boolean;
  completed: boolean;
  firedReasons: Set<string>;
  lastDbWriteMs: number;
  lastSeenMs: number;
}

const meta = new Map<string, FlightMeta>();

export function _resetTelemetryState() {
  meta.clear();
}

function haversineM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6_371_000;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

async function loadMeta(flightId: string): Promise<FlightMeta | null> {
  const cached = meta.get(flightId);
  if (cached) return cached;
  const [row] = await prisma.$queryRaw<{ orderId: string; hubId: string; dropLat: number; dropLng: number }[]>`
    SELECT f."orderId" AS "orderId", o."hubId" AS "hubId",
           ST_Y(dp.location::geometry) AS "dropLat", ST_X(dp.location::geometry) AS "dropLng"
    FROM flights f JOIN orders o ON o.id = f."orderId" JOIN drop_points dp ON dp.id = o."dropPointId"
    WHERE f.id = ${flightId}`;
  if (!row) return null;
  const m: FlightMeta = {
    orderId: row.orderId, hubId: row.hubId, dropLat: row.dropLat, dropLng: row.dropLng,
    arrived: false, returning: false, inFlight: false, completed: false,
    firedReasons: new Set(), lastDbWriteMs: 0, lastSeenMs: 0,
  };
  meta.set(flightId, m);
  return m;
}

/** Back at the hub without delivering (closed airspace, safety hold): a bike takes the parcel. */
async function sendByBikeIfBroughtBack(m: FlightMeta, msg: TelemetryMsg) {
  if (m.arrived) return;
  const point = `SRID=4326;POINT(${msg.lng} ${msg.lat})`;
  // Landed anywhere else, the parcel is not at the hub for a rider to collect.
  const atHub = await prisma.$queryRaw<unknown[]>`
    SELECT 1 FROM hubs WHERE id = ${m.hubId} AND ST_DWithin(location, ST_GeogFromText(${point}), 100)`;
  if (!atHub.length) return;
  const moved = await prisma.order.updateMany({ where: { id: m.orderId, status: 'in_flight' }, data: { status: 'ready', mode: 'bike' } });
  if (!moved.count) return;
  await prisma.orderEvent.create({ data: { orderId: m.orderId, status: 'ready', actorType: 'system', note: 'drone came back: sent by bike' } });
  await publish('order:' + m.orderId, { type: 'order_status', order_id: m.orderId, status: 'ready', at: new Date().toISOString() });
  await startGround(m.orderId);
}

export async function handleTelemetry(msg: TelemetryMsg): Promise<void> {
  if (await sosTelemetry(msg)) return; // SOS flights have no order
  const m = await loadMeta(msg.flight_id);
  if (!m) return;
  const nowMs = Date.parse(msg.ts) || Date.now();
  m.lastSeenMs = nowMs;

  // Always update the drone's live position/battery.
  await prisma.$executeRawUnsafe(
    `UPDATE drones SET "lastLocation"=ST_GeogFromText($2), "lastAltM"=$3, "batteryPct"=$4, "lastSeenAt"=now(), "updatedAt"=now() WHERE id=$1`,
    msg.drone_id, `SRID=4326;POINT(${msg.lng} ${msg.lat})`, msg.alt_m, msg.battery_pct,
  );

  // S5-AUTO-00: an autonomous failsafe is logged as actor=system (null user) with
  // its reason code, once per flight per reason, and raised on the ops channel.
  if (msg.event === 'failsafe' && msg.reason && !m.firedReasons.has(msg.reason)) {
    m.firedReasons.add(msg.reason);
    await prisma.auditLog.create({
      data: {
        action: 'drone_failsafe', entity: 'drone', entityId: msg.drone_id,
        payload: { reason: msg.reason, flight_id: msg.flight_id, order_id: m.orderId, actor: 'system' },
      },
    });
    await publish('ops', { type: 'alert', level: 'info', code: msg.reason, drone_id: msg.drone_id, flight_id: msg.flight_id, message: `Drone ${msg.drone_id}: ${msg.reason}` });
  }

  // Drones are autonomous: mark the status the moment it is airborne.
  if (!m.inFlight && (msg.phase === 'takeoff' || msg.phase === 'cruise_out')) {
    m.inFlight = true;
    await prisma.$executeRawUnsafe(`UPDATE drones SET status='autonomous_in_flight', "updatedAt"=now() WHERE id=$1`, msg.drone_id);
  }

  // Persist a telemetry row roughly every 5 s of stream.
  if (nowMs - m.lastDbWriteMs >= 5000) {
    m.lastDbWriteMs = nowMs;
    await prisma.$executeRawUnsafe(
      `INSERT INTO telemetry ("flightId","droneId",ts,location,"altM","speedMps","headingDeg","batteryPct",phase)
       VALUES ($1,$2,$3,ST_GeogFromText($4),$5,$6,$7,$8,$9)`,
      msg.flight_id, msg.drone_id, new Date(nowMs), `SRID=4326;POINT(${msg.lng} ${msg.lat})`,
      msg.alt_m, msg.speed_mps, msg.heading_deg, msg.battery_pct, msg.phase,
    );
  }

  const remainingM = haversineM(msg.lat, msg.lng, m.dropLat, m.dropLng);
  const etaS = msg.speed_mps > 0.5 ? Math.round(remainingM / msg.speed_mps) : null;

  // Phase-driven order/drone transitions (each fires once).
  if (msg.phase === 'lowering' && !m.arrived) {
    m.arrived = true;
    await prisma.order.update({ where: { id: m.orderId }, data: { arrivedAt: new Date(), lockerSlot: 'A1' } });
    await setOrderStatus(m.orderId, 'arrived', { arrivedAt: new Date() });
  } else if (msg.phase === 'cruise_back' && !m.returning) {
    m.returning = true;
    await prisma.$executeRawUnsafe(`UPDATE drones SET status='autonomous_returning', "updatedAt"=now() WHERE id=$1`, msg.drone_id);
  } else if ((msg.phase === 'landed' || msg.phase === 'charging') && !m.completed) {
    m.completed = true;
    // A charging drone keeps reporting its old flight: finish it only once.
    const done = await prisma.flight.updateMany({ where: { id: msg.flight_id, status: { not: 'completed' } },
      data: { status: 'completed', phase: msg.phase, endedAt: new Date() } });
    if (done.count) {
      await prisma.$executeRawUnsafe(`UPDATE drones SET status='idle', "updatedAt"=now() WHERE id=$1`, msg.drone_id);
      await publishDroneReturned(m.hubId, msg.drone_id);
      await sendByBikeIfBroughtBack(m, msg);
    }
    await pumpQueue(); // battery rises while charging, so a waiting order may fit now
  }

  if (m.completed && msg.phase === 'charging') meta.delete(msg.flight_id);

  // Forward live telemetry to the order, hub and fleet channels.
  const payload = {
    type: 'telemetry', flight_id: msg.flight_id, drone_id: msg.drone_id, ts: msg.ts,
    lat: msg.lat, lng: msg.lng, alt_m: msg.alt_m, heading_deg: msg.heading_deg,
    speed_mps: msg.speed_mps, battery_pct: msg.battery_pct, phase: msg.phase, eta_s: etaS,
  };
  await publish(`order:${m.orderId}`, payload);
  await publish(`hub:${m.hubId}`, payload);
  await publish('fleet', payload);
}

// Subscribe to the Redis 'telemetry' channel the simulator publishes on.
export async function startTelemetryIngest(): Promise<void> {
  const sub = redis.duplicate();
  await sub.subscribe('telemetry');
  sub.on('message', (_ch, raw) => {
    try {
      const msg = JSON.parse(raw) as TelemetryMsg & { type?: string };
      if (msg.type === 'heartbeat' || !msg.flight_id) return;
      void handleTelemetry(msg);
    } catch {
      /* ignore malformed telemetry */
    }
  });
}

// Watchdog: warn on the ops channel if an active flight goes quiet for >10 s.
export function startTelemetryWatchdog(): NodeJS.Timeout {
  return setInterval(() => {
    const now = Date.now();
    for (const [flightId, m] of meta) {
      if (!m.completed && m.lastSeenMs && now - m.lastSeenMs > 10_000) {
        void publish('ops', { type: 'alert', level: 'warning', code: 'LOST_TELEMETRY', message: `No telemetry from flight ${flightId}`, flight_id: flightId });
        m.lastSeenMs = now; // avoid repeating every tick
      }
    }
  }, 5000);
}
