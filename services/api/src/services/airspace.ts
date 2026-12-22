// S4-BE-03/04 (needed by S7-FE-01): no-fly zones, route planning and in-flight re-planning.
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { newId } from '../lib/ids.js';
import { mlFetch } from '../lib/mlClient.js';
import { simClient } from '../lib/simClient.js';
import { logger } from '../lib/logger.js';

export const SOURCE_NOTE = 'APPROXIMATE - verify on Digital Sky airspace map';
const BUFFER_M = 100;
const MAX_AREA_M2 = 50e6;

export interface LatLng { lat: number; lng: number }
export interface Plan {
  feasible: boolean;
  waypoints: (LatLng & { alt_m: number })[];
  distance_km: number | null;
  straight_km: number;
  detour_pct: number | null;
  est_flight_min: number | null;
  energy_wh: number | null;
  zones_avoided: string[];
  reason: string | null;
}

export const zoneInput = z.object({
  name: z.string().trim().min(1).max(80),
  zone_type: z.literal('temporary'),
  geometry: z.object({ type: z.literal('Polygon'), coordinates: z.array(z.array(z.tuple([z.number(), z.number()])).min(4)).min(1) }),
  active_from: z.string().datetime({ offset: true }).nullish(),
  active_to: z.string().datetime({ offset: true }).nullish(),
  note: z.string().max(300).nullish(),
});
export const zonePatch = zoneInput.partial();

interface ZoneRow {
  id: string; name: string; zoneType: string; maxAltM: number | null; activeFrom: Date | null; activeTo: Date | null;
  source: string | null; note: string | null; isSeed: boolean; geometry: string;
}

const COLUMNS = Prisma.sql`id, name, "zoneType"::text AS "zoneType", "maxAltM"::float8 AS "maxAltM",
  "activeFrom", "activeTo", source, note, "isSeed", ST_AsGeoJSON(geometry) AS geometry`;
const activeAt = (at: Date) => Prisma.sql`("activeFrom" IS NULL OR "activeFrom" <= ${at}) AND ("activeTo" IS NULL OR "activeTo" > ${at})`;
const restricted = (at: Date) =>
  Prisma.sql`("zoneType" <> 'yellow' OR "maxAltM" IS NULL OR "maxAltM" < 55) AND ${activeAt(at)}`;

const feature = (z: ZoneRow) => ({
  type: 'Feature' as const,
  id: z.id,
  properties: {
    name: z.name, zone_type: z.zoneType, max_alt_m: z.maxAltM, source: z.source, note: z.note, is_seed: z.isSeed,
    active_from: z.activeFrom?.toISOString() ?? null, active_to: z.activeTo?.toISOString() ?? null,
  },
  geometry: JSON.parse(z.geometry) as { type: string; coordinates: unknown },
});

/** Zones touching the box that are active now or later (or at `at`, when given). */
export async function listZones(bbox: string, at?: string) {
  const box = bbox.split(',').map(Number);
  if (box.length !== 4 || box.some((n) => !Number.isFinite(n)) || box[0] >= box[2] || box[1] >= box[3])
    throw new AppError(400, 'INVALID_BBOX', 'bbox is minLng,minLat,maxLng,maxLat');
  if (at && Number.isNaN(Date.parse(at))) throw new AppError(422, 'INVALID_TIME_RANGE', 'active_at is not a time');
  const rows = await prisma.$queryRaw<ZoneRow[]>`
    SELECT ${COLUMNS} FROM airspace_zones
    WHERE ST_Intersects(geometry, ST_MakeEnvelope(${box[0]}, ${box[1]}, ${box[2]}, ${box[3]}, 4326)::geography)
      AND ${at ? activeAt(new Date(at)) : Prisma.sql`("activeTo" IS NULL OR "activeTo" > now())`}
    ORDER BY "isSeed" DESC, "createdAt"`;
  return { type: 'FeatureCollection' as const, features: rows.map(feature) };
}

async function zoneById(id: string): Promise<ZoneRow> {
  const [row] = await prisma.$queryRaw<ZoneRow[]>`SELECT ${COLUMNS} FROM airspace_zones WHERE id = ${id}`;
  if (!row) throw new AppError(404, 'ZONE_NOT_FOUND', 'Zone not found');
  return row;
}

async function checkGeometry(geometry: { coordinates: [number, number][][] }): Promise<string> {
  const closed = geometry.coordinates.every((r) => r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]);
  const json = JSON.stringify(geometry);
  const bad = () => new AppError(422, 'INVALID_GEOMETRY', 'Draw a closed shape that does not cross itself, under 50 km²');
  if (!closed) throw bad();
  const [check] = await prisma.$queryRaw<{ valid: boolean; area: number }[]>`
    SELECT ST_IsValid(g) AS valid, ST_Area(g::geography) AS area FROM (SELECT ST_GeomFromGeoJSON(${json}) AS g) s`;
  if (!check.valid || Number(check.area) > MAX_AREA_M2) throw bad();
  return json;
}

function checkTimes(from: Date | null, to: Date | null) {
  if (from && to && from >= to) throw new AppError(422, 'INVALID_TIME_RANGE', 'The zone must end after it starts');
}

const date = (s: string | null | undefined) => (s ? new Date(s) : null);
const audit = (actorUserId: string, action: string, id: string, payload: object = {}) =>
  prisma.auditLog.create({ data: { action, actorUserId, entity: 'airspace_zone', entityId: id, payload } });

export async function createZone(input: z.infer<typeof zoneInput>, userId: string) {
  const json = await checkGeometry(input.geometry);
  checkTimes(date(input.active_from), date(input.active_to));
  const id = newId('zn');
  await prisma.$executeRaw`
    INSERT INTO airspace_zones (id, name, "zoneType", geometry, "activeFrom", "activeTo", source, "isSeed", note, "createdBy")
    VALUES (${id}, ${input.name}, 'temporary', ST_Multi(ST_GeomFromGeoJSON(${json}))::geography,
      ${date(input.active_from)}, ${date(input.active_to)}, ${SOURCE_NOTE}, false, ${input.note ?? null}, ${userId})`;
  await audit(userId, 'zone_create', id, { name: input.name });
  const affected = await replanFlights(id);
  return { ...feature(await zoneById(id)), affected_flights: affected.map((a) => a.flight_id), affected };
}

export async function updateZone(id: string, input: z.infer<typeof zonePatch>, userId: string) {
  const zone = await zoneById(id);
  if (zone.isSeed) throw new AppError(409, 'SEED_ZONE_READ_ONLY', 'Seed zones cannot be changed');
  const json = input.geometry ? await checkGeometry(input.geometry) : null;
  const from = input.active_from === undefined ? zone.activeFrom : date(input.active_from);
  const to = input.active_to === undefined ? zone.activeTo : date(input.active_to);
  checkTimes(from, to);
  await prisma.$executeRaw`
    UPDATE airspace_zones SET name = ${input.name ?? zone.name}, note = ${input.note === undefined ? zone.note : input.note},
      "activeFrom" = ${from}, "activeTo" = ${to}
      ${json ? Prisma.sql`, geometry = ST_Multi(ST_GeomFromGeoJSON(${json}))::geography` : Prisma.empty}
    WHERE id = ${id}`;
  await audit(userId, 'zone_update', id);
  await replanFlights(id);
  return feature(await zoneById(id));
}

export async function deleteZone(id: string, userId: string) {
  const zone = await zoneById(id);
  if (zone.isSeed) throw new AppError(409, 'SEED_ZONE_READ_ONLY', 'Seed zones cannot be deleted');
  await prisma.$executeRaw`DELETE FROM airspace_zones WHERE id = ${id}`;
  await audit(userId, 'zone_delete', id, { name: zone.name });
}

async function metres(a: LatLng, b: LatLng): Promise<number> {
  const [row] = await prisma.$queryRaw<{ m: number }[]>`
    SELECT ST_Distance(ST_MakePoint(${a.lng}, ${a.lat})::geography, ST_MakePoint(${b.lng}, ${b.lat})::geography) AS m`;
  return Number(row.m);
}

async function plannerZones(at = new Date()) {
  const rows = await prisma.$queryRaw<ZoneRow[]>`SELECT ${COLUMNS} FROM airspace_zones WHERE ${activeAt(at)}`;
  return rows.map((z) => ({ id: z.id, zone_type: z.zoneType, max_alt_m: z.maxAltM, geometry: JSON.parse(z.geometry) }));
}

export async function planRoute(from: LatLng, to: LatLng, payloadG = 0, allowYellow = false): Promise<Plan> {
  return mlFetch<Plan>('/ml/v1/routes/plan', {
    method: 'POST',
    body: JSON.stringify({ from, to, payload_g: payloadG, allow_yellow: allowYellow, zones: await plannerZones() }),
  }, 2000);
}

/**
 * The route a drone would fly, or null when there is no safe one. The planner is only
 * asked when a zone is in the way; if it cannot answer then, the drone does not fly.
 */
export async function flightPath(from: LatLng, to: LatLng, payloadG = 0): Promise<{ distanceM: number; points: LatLng[] } | null> {
  const line = `SRID=4326;LINESTRING(${from.lng} ${from.lat}, ${to.lng} ${to.lat})`;
  const [hit] = await prisma.$queryRaw<{ blocked: boolean }[]>`
    SELECT EXISTS (SELECT 1 FROM airspace_zones WHERE ${restricted(new Date())}
      AND ST_DWithin(geometry, ST_GeogFromText(${line}), ${BUFFER_M})) AS blocked`;
  if (!hit.blocked) return { distanceM: await metres(from, to), points: [from, to] };
  try {
    const plan = await planRoute(from, to, payloadG);
    if (plan.feasible && plan.distance_km != null) return { distanceM: plan.distance_km * 1000, points: plan.waypoints };
  } catch (err) {
    logger.warn({ err }, 'Route planner unavailable while a zone blocks the straight line');
  }
  return null;
}

export const lineString = (points: LatLng[]) =>
  `SRID=4326;LINESTRING(${points.map((p) => `${p.lng} ${p.lat}`).join(', ')})`;

/** Re-route (or turn back) every flight whose path now crosses this zone. */
export async function replanFlights(zoneId: string) {
  const flights = await prisma.$queryRaw<{
    id: string; orderId: string | null; droneId: string; droneName: string; status: string; phase: string | null;
    km: number; hubLat: number; hubLng: number; dropLat: number; dropLng: number; lat: number | null; lng: number | null;
  }[]>`
    SELECT f.id, f."orderId", f."droneId", d.name AS "droneName", f.status::text AS status, f.phase::text AS phase,
      COALESCE(f."distanceKm", 0)::float8 AS km,
      ST_Y(h.location::geometry) AS "hubLat", ST_X(h.location::geometry) AS "hubLng",
      ST_Y(p.location::geometry) AS "dropLat", ST_X(p.location::geometry) AS "dropLng",
      ST_Y(d."lastLocation"::geometry) AS lat, ST_X(d."lastLocation"::geometry) AS lng
    FROM flights f JOIN drones d ON d.id = f."droneId" LEFT JOIN orders o ON o.id = f."orderId"
      LEFT JOIN sos_vehicles v ON v."flightId" = f.id
      JOIN hubs h ON h.id = COALESCE(o."hubId", d."hubId")
      JOIN drop_points p ON p.id = COALESCE(o."dropPointId", v."dropPointId")
      JOIN airspace_zones z ON z.id = ${zoneId}
    WHERE f.status IN ('planned', 'in_progress') AND (z."activeTo" IS NULL OR z."activeTo" > now())
      AND (z."activeFrom" IS NULL OR z."activeFrom" <= now()) AND ST_DWithin(z.geometry, f.route, ${BUFFER_M})`;

  const affected = [];
  for (const f of flights) {
    const hub = { lat: f.hubLat, lng: f.hubLng };
    const outbound = f.status === 'planned' || f.phase === 'takeoff' || f.phase === 'cruise_out';
    const here = f.status === 'in_progress' && f.lat != null && f.lng != null ? { lat: f.lat, lng: f.lng } : hub;
    const path = outbound ? await flightPath(here, { lat: f.dropLat, lng: f.dropLng }) : null;
    let action: 'rerouted' | 'returning' | 'recheck_at_takeoff' | 'returning_home' = 'rerouted';
    let addedKm = 0;
    try {
      if (f.status === 'planned') action = 'recheck_at_takeoff';
      else if (!outbound) action = 'returning_home';
      else if (!path) {
        action = 'returning';
        await simClient.command(f.droneId, 'return_to_hub');
      } else {
        const full = here === hub ? path.points : [hub, ...path.points];
        addedKm = Math.max(0, (here === hub ? path.distanceM : (await metres(hub, here)) + path.distanceM) / 1000 - f.km);
        await simClient.replan(f.droneId, path.points.slice(1).map((p) => ({ ...p, alt_m: 55 })));
        await prisma.$executeRaw`UPDATE flights SET route = ST_GeogFromText(${lineString(full)}),
          "distanceKm" = ${f.km + addedKm} WHERE id = ${f.id}`;
      }
    } catch (err) {
      logger.error({ err, flightId: f.id }, 'Could not re-plan flight');
    }
    affected.push({
      flight_id: f.id, order_id: f.orderId, drone_name: f.droneName, action,
      added_km: Math.round(addedKm * 10) / 10, added_min: Math.round(addedKm / 0.9),
    });
  }
  return affected;
}
