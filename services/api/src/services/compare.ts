// S8-BE-01: drone vs bike. Trip facts are stored per order; money and CO2 are worked
// out when read, so an edited assumption changes the numbers at once.
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';
import { flightPath, type LatLng } from './airspace.js';
import { chooseDrone } from './droneChoice.js';

const KEY = 'cost_assumptions';
const num = z.number().finite().min(0);

export const assumptionsInput = z.object({
  drone_cost_per_km_inr: num,
  drone_fixed_cost_per_flight_inr: num,
  operator_cost_per_hour_inr: num,
  drones_per_operator: z.number().int().min(1).max(50),
  bike_cost_per_delivery_inr: num,
  bike_cost_per_km_inr: num,
  bike_co2_g_per_km: num,
  drone_co2_g_per_km: num,
  traffic_factor_by_hour: z.record(z.string().regex(/^([01]?\d|2[0-3])$/), num),
});
export type Assumptions = z.infer<typeof assumptionsInput>;

// TEAM ASSUMPTION, every one (docs/data-card.md). Replace with real quotes before citing.
export const ASSUMPTION_DEFAULTS: Assumptions = {
  drone_cost_per_km_inr: 3.5,
  drone_fixed_cost_per_flight_inr: 15,
  operator_cost_per_hour_inr: 250,
  drones_per_operator: 5,
  bike_cost_per_delivery_inr: 40,
  bike_cost_per_km_inr: 2.5,
  bike_co2_g_per_km: 35,
  drone_co2_g_per_km: 3,
  traffic_factor_by_hour: { '8': 1.4, '9': 1.5, '18': 1.6, '19': 1.6, '20': 1.4 },
};

export async function getAssumptions() {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const saved = assumptionsInput.safeParse(row?.value);
  return {
    ...(saved.success ? saved.data : ASSUMPTION_DEFAULTS),
    version: row?.version ?? 1,
    updated_by: row?.updatedBy ?? null,
    updated_at: row?.updatedAt.toISOString() ?? null,
  };
}

export async function putAssumptions(body: unknown, userId: string) {
  const input = assumptionsInput.safeParse(body);
  if (!input.success) {
    throw new AppError(422, 'VALUE_OUT_OF_RANGE', 'All numbers must be 0 or more; drones per operator 1-50',
      { fields: input.error.issues.map((i) => i.path.join('.')) });
  }
  await prisma.$transaction([
    prisma.setting.upsert({
      where: { key: KEY },
      // Version 1 is the built-in defaults, so the first edit is version 2.
      create: { key: KEY, value: input.data, version: 2, updatedBy: userId },
      update: { value: input.data, version: { increment: 1 }, updatedBy: userId },
    }),
    prisma.auditLog.create({ data: { action: KEY, actorUserId: userId, entity: 'setting', entityId: KEY, payload: input.data } }),
  ]);
  return getAssumptions();
}

export interface TripFacts {
  drone_min: number;
  drone_km: number;
  bike_km: number;
  bike_ride_min: number; // without traffic or handover
  hour: number;
  bike_source: string;
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

export function costTrip(t: TripFacts, a: Assumptions) {
  const factor = a.traffic_factor_by_hour[String(t.hour)] ?? 1;
  const drone = {
    eta_min: round(t.drone_min),
    distance_km: round(t.drone_km, 2),
    cost_inr: round(a.drone_fixed_cost_per_flight_inr + a.drone_cost_per_km_inr * t.drone_km
      + (a.operator_cost_per_hour_inr / a.drones_per_operator) * (t.drone_min / 60)),
    co2_g: round(a.drone_co2_g_per_km * t.drone_km, 0),
  };
  const bike = {
    eta_min: round(t.bike_ride_min * factor + 3), // 3 min parking and handover
    distance_km: round(t.bike_km, 2),
    cost_inr: round(a.bike_cost_per_delivery_inr + a.bike_cost_per_km_inr * t.bike_km),
    co2_g: round(a.bike_co2_g_per_km * t.bike_km, 0),
  };
  return {
    drone,
    bike,
    savings: {
      minutes: round(bike.eta_min - drone.eta_min),
      cost_inr: round(bike.cost_inr - drone.cost_inr),
      co2_g: bike.co2_g - drone.co2_g,
    },
  };
}

interface BikeRoute { km: number; rideMin: number; source: string; points: LatLng[] }
const routes = new Map<string, BikeRoute>();

export async function bikeRoute(pair: string, from: LatLng, to: LatLng, straightM: number): Promise<BikeRoute> {
  const cached = routes.get(pair);
  if (cached) return cached;
  const km = (straightM * 1.4) / 1000;
  const fallback = { km, rideMin: (km / 20) * 60, source: 'fallback', points: [from, to] };
  const key = process.env.ORS_API_KEY;
  if (!key) return fallback;
  try {
    const url = 'https://api.openrouteservice.org/v2/directions/cycling-regular'
      + `?start=${from.lng},${from.lat}&end=${to.lng},${to.lat}`;
    const res = await fetch(url, { headers: { Authorization: key }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const body = (await res.json()) as {
      features: { properties: { summary: { distance: number; duration: number } }; geometry: { coordinates: [number, number][] } }[];
    };
    const feature = body.features[0];
    const found = {
      km: feature.properties.summary.distance / 1000,
      rideMin: feature.properties.summary.duration / 60,
      source: 'openrouteservice cycling-regular x traffic factor',
      points: feature.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
    };
    routes.set(pair, found);
    return found;
  } catch (err) {
    logger.warn({ err: String(err) }, 'OpenRouteService unavailable; using the straight-line estimate');
    return fallback; // not cached, so it is retried next time
  }
}

async function ends(hubId: string, dropPointId: string) {
  const [hub] = await prisma.$queryRaw<{ name: string; lat: number; lng: number }[]>`
    SELECT name, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM hubs WHERE id = ${hubId}`;
  if (!hub) throw new AppError(404, 'HUB_NOT_FOUND', 'Hub not found');
  const [drop] = await prisma.$queryRaw<{ name: string; lat: number; lng: number; m: number }[]>`
    SELECT d.name, ST_Y(d.location::geometry) lat, ST_X(d.location::geometry) lng,
      ST_Distance(d.location, h.location) m
    FROM drop_points d, hubs h WHERE d.id = ${dropPointId} AND h.id = ${hubId}`;
  if (!drop) throw new AppError(404, 'DROP_POINT_NOT_FOUND', 'Drop point not found');
  return { hub, drop };
}

async function trip(hubId: string, dropPointId: string, hour: number, payloadG: number) {
  const { hub, drop } = await ends(hubId, dropPointId);
  const from = { lat: hub.lat, lng: hub.lng };
  const to = { lat: drop.lat, lng: drop.lng };
  const path = payloadG <= 2500 ? await flightPath(from, to, payloadG) : null;
  if (!path) throw new AppError(422, 'ROUTE_NOT_FEASIBLE', 'A drone cannot fly this trip');
  const [bike, choice] = await Promise.all([
    bikeRoute(`${hubId}:${dropPointId}`, from, to, drop.m),
    chooseDrone(hubId, dropPointId, payloadG),
  ]);
  const facts: TripFacts = {
    // 12 m/s cruise, take-off and landing, lowering, waiting for a charged drone.
    drone_min: path.distanceM / 12 / 60 + 2 + 0.5 + (choice.waitS ?? 0) / 60,
    drone_km: path.distanceM / 1000,
    bike_km: bike.km,
    bike_ride_min: bike.rideMin,
    hour,
    bike_source: bike.source,
  };
  return { facts, names: { hub: hub.name, drop: drop.name }, droneRoute: path.points, bikePoints: bike.points };
}

export async function compare(input: { hub_id: string; drop_point_id: string; hour: number; payload_g: number }) {
  const [t, a] = await Promise.all([trip(input.hub_id, input.drop_point_id, input.hour, input.payload_g), getAssumptions()]);
  return { ...costTrip(t.facts, a), assumptions_version: a.version, bike_source: t.facts.bike_source };
}

const istHour = (d: Date) => new Date(d.getTime() + 330 * 60000).getUTCHours();

/** Called when an order is delivered. A failure here must never fail the delivery. */
export async function recordMetrics(orderId: string): Promise<void> {
  try {
    const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    const t = await trip(order.hubId, order.dropPointId, istHour(order.deliveredAt ?? new Date()), order.totalWeightG);
    await prisma.order.update({ where: { id: orderId }, data: { metrics: { ...t.facts } } });
  } catch (err) {
    logger.warn({ err: String(err), orderId }, 'Trip comparison not recorded');
  }
}

const line = (points: LatLng[]) => ({ type: 'LineString', coordinates: points.map((p) => [p.lng, p.lat]) });

export async function comparisonSummary(q: { from: string; to: string; hub_id?: string }) {
  const start = new Date(`${q.from}T00:00:00+05:30`);
  const end = new Date(new Date(`${q.to}T00:00:00+05:30`).getTime() + 86400000);
  if (end.getTime() - start.getTime() > 367 * 86400000 || end <= start) {
    throw new AppError(422, 'RANGE_TOO_LONG', 'Choose up to one year, ending after it starts');
  }
  const hub = q.hub_id ?? null;
  // Orders delivered before this existed (or seeded) get straight-line facts once.
  await prisma.$executeRaw`
    UPDATE orders o SET metrics = jsonb_build_object(
      'drone_min', ST_Distance(h.location, d.location) / 12 / 60 + 2.5,
      'drone_km', ST_Distance(h.location, d.location) / 1000,
      'bike_km', ST_Distance(h.location, d.location) * 1.4 / 1000,
      'bike_ride_min', ST_Distance(h.location, d.location) * 1.4 / 1000 / 20 * 60,
      'hour', EXTRACT(hour FROM o."deliveredAt" AT TIME ZONE 'Asia/Kolkata')::int,
      'bike_source', 'fallback')
    FROM hubs h, drop_points d
    WHERE h.id = o."hubId" AND d.id = o."dropPointId" AND o.metrics IS NULL AND o.status = 'delivered'
      AND o."deliveredAt" >= ${start} AND o."deliveredAt" < ${end}
      AND (${hub}::text IS NULL OR o."hubId" = ${hub})`;
  const orders = await prisma.order.findMany({
    where: { status: 'delivered', deliveredAt: { gte: start, lt: end }, ...(hub ? { hubId: hub } : {}) },
    select: { id: true, hubId: true, dropPointId: true, totalWeightG: true, metrics: true },
    orderBy: { deliveredAt: 'desc' },
  });
  const a = await getAssumptions();
  const trips = orders.filter((o) => o.metrics).map((o) => costTrip(o.metrics as unknown as TripFacts, a));
  const mean = (f: (t: (typeof trips)[number]) => number) =>
    trips.length ? round(trips.reduce((s, t) => s + f(t), 0) / trips.length) : 0;
  let sample = null;
  for (const o of orders.slice(0, 5)) {
    try {
      const { hour } = o.metrics as unknown as TripFacts;
      const t = await trip(o.hubId, o.dropPointId, hour, o.totalWeightG);
      sample = {
        order_id: o.id,
        hub_name: t.names.hub,
        drop_name: t.names.drop,
        hour,
        traffic_factor: a.traffic_factor_by_hour[String(hour)] ?? 1,
        ...costTrip(t.facts, a),
        bike_source: t.facts.bike_source,
        drone_route: line(t.droneRoute),
        bike_route: line(t.bikePoints),
      };
      break;
    } catch (err) {
      if (!(err instanceof AppError)) throw err; // a trip no drone can fly: try the next
    }
  }
  return {
    data_source: 'simulated',
    orders: trips.length,
    assumptions_version: a.version,
    avg: {
      drone_min: mean((t) => t.drone.eta_min), bike_min: mean((t) => t.bike.eta_min),
      drone_cost_inr: mean((t) => t.drone.cost_inr), bike_cost_inr: mean((t) => t.bike.cost_inr),
      drone_co2_g: mean((t) => t.drone.co2_g), bike_co2_g: mean((t) => t.bike.co2_g),
    },
    share_faster_pct: trips.length ? round((100 * trips.filter((t) => t.drone.eta_min < t.bike.eta_min).length) / trips.length) : 0,
    sample_trip: sample,
  };
}
