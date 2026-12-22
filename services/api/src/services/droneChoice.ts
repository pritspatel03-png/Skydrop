// S7-BE-01: which drone can finish this trip now, and if none, when one can.
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { flightPath, type LatLng } from './airspace.js';
import { CHARGE_PCT_PER_S, requiredBatteryPct, secondsToCharge } from '../lib/energy.js';

export interface DroneRow {
  id: string;
  name: string;
  status: string;
  batteryPct: number;
  batteryWh: number;
  speedMps: number;
  rangeKm: number;
}

export interface Choice {
  drone: DroneRow | null; // ready now
  waitS: number | null; // seconds until an idle drone has charged enough; null = none will
  distanceM: number;
  path: LatLng[] | null; // hub to drop; null = no safe route
  next: { name: string; batteryPct: number; neededPct: number } | null; // the drone that will be ready first
}

/** Hub to drop point, around any active zone. */
export async function routeFor(hubId: string, dropPointId: string, payloadG: number, db: Prisma.TransactionClient = prisma) {
  const [ends] = await db.$queryRaw<{ hLat: number; hLng: number; dLat: number; dLng: number }[]>`
    SELECT ST_Y(h.location::geometry) AS "hLat", ST_X(h.location::geometry) AS "hLng",
      ST_Y(d.location::geometry) AS "dLat", ST_X(d.location::geometry) AS "dLng"
    FROM hubs h, drop_points d WHERE h.id = ${hubId} AND d.id = ${dropPointId}`;
  if (!ends) return null;
  return flightPath({ lat: ends.hLat, lng: ends.hLng }, { lat: ends.dLat, lng: ends.dLng }, payloadG);
}

export async function chooseDrone(
  hubId: string,
  dropPointId: string,
  payloadG: number,
  db: Prisma.TransactionClient = prisma,
  lock = false,
  // S9-BE-02: with SOS on, the best-charged drone of each hub is held back for it.
  { keepForSos = config.SOS_REQUESTS_ENABLED, reservePct }: { keepForSos?: boolean; reservePct?: number } = {},
): Promise<Choice> {
  const route = await routeFor(hubId, dropPointId, payloadG, db);
  if (!route) return { drone: null, waitS: null, distanceM: 0, path: null, next: null };
  const distanceM = route.distanceM;
  const path = route.points;
  const weather = await db.weatherObservation.findFirst({ orderBy: { observedAt: 'desc' } });
  const rows = await db.$queryRaw<DroneRow[]>`
    SELECT id, name, status::text AS status, "batteryPct"::float8 AS "batteryPct",
      COALESCE("batteryWh", 300)::float8 AS "batteryWh", "cruiseSpeedMps"::float8 AS "speedMps",
      "rangeKm"::float8 AS "rangeKm"
    FROM drones WHERE "hubId" = ${hubId} AND status = 'idle' AND health = 'ok' AND "maxPayloadG" >= ${payloadG}
    ORDER BY "batteryPct" DESC ${lock ? Prisma.sql`FOR UPDATE SKIP LOCKED` : Prisma.empty}`;

  let waitS: number | null = null;
  let next: Choice['next'] = null;
  for (const drone of rows.slice(keepForSos ? 1 : 0)) {
    if (drone.rangeKm * 1000 < 2 * distanceM) continue;
    const needed = requiredBatteryPct({
      oneWayM: distanceM, payloadG, windMps: Number(weather?.windMps ?? 0),
      batteryWh: drone.batteryWh, speedMps: drone.speedMps,
    }, reservePct);
    if (drone.batteryPct >= needed) return { drone, waitS: 0, distanceM, path, next: null };
    if (needed > 100) continue;
    const wait = secondsToCharge(drone.batteryPct, needed);
    if (waitS === null || wait < waitS) {
      waitS = wait;
      next = { name: drone.name, batteryPct: Math.floor(drone.batteryPct), neededPct: Math.ceil(needed) };
    }
  }
  return { drone: null, waitS, distanceM, path, next };
}

/** Can this particular drone finish this order's trip now? */
export async function canFinish(
  order: { hubId: string; dropPointId: string },
  drone: { batteryPct: unknown; batteryWh?: unknown; cruiseSpeedMps?: unknown },
  payloadG: number,
  db: Prisma.TransactionClient = prisma,
): Promise<boolean> {
  const route = await routeFor(order.hubId, order.dropPointId, payloadG, db);
  if (!route) return false;
  const weather = await db.weatherObservation.findFirst({ orderBy: { observedAt: 'desc' } });
  return Number(drone.batteryPct) >= requiredBatteryPct({
    oneWayM: route.distanceM, payloadG, windMps: Number(weather?.windMps ?? 0),
    batteryWh: Number(drone.batteryWh ?? 300), speedMps: Number(drone.cruiseSpeedMps ?? 15),
  });
}

/** The simulator only reports drones it has flown; charge the other idle ones here. */
export async function chargeIdleDrones(elapsedS: number): Promise<void> {
  await prisma.$executeRaw`
    UPDATE drones SET "batteryPct" = LEAST(100, "batteryPct" + ${elapsedS * CHARGE_PCT_PER_S}), "updatedAt" = now()
    WHERE status = 'idle' AND "batteryPct" < 100
      AND ("lastSeenAt" IS NULL OR "lastSeenAt" < now() - interval '15 seconds')`;
}
