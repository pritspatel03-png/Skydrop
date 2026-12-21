// S8-ML-01: gather demand, zones and hubs; the optimiser itself lives in the ML service.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { mlFetch } from '../lib/mlClient.js';

export interface PlanInput { k: number; range_km: number; exclude_yellow: boolean; keep_existing_hubs: boolean }

interface MlPlan {
  hubs: { rank: number; center: { lat: number; lng: number }; h3: string; existing_hub_id: string | null; covered_orders_per_day: number }[];
  coverage_pct: number;
  avg_flight_min: number;
  current: { coverage_pct: number; avg_flight_min: number };
  uncovered_top_cells: { h3: string; orders_per_day: number }[];
  solve_time_ms: number;
}

async function demandCells() {
  // Orders per day per cell, from the latest all-hours hotspot run.
  return prisma.$queryRaw<{ h3: string; orders_per_day: number }[]>`
    SELECT "h3Cell" AS h3, (orders::float8 / GREATEST(1, "periodTo" - "periodFrom" + 1)) AS orders_per_day
    FROM hotspot_cells
    WHERE hour IS NULL AND "periodTo" = (SELECT max("periodTo") FROM hotspot_cells WHERE hour IS NULL)`;
}

async function areaName(lat: number, lng: number): Promise<string> {
  const [row] = await prisma.$queryRaw<{ name: string }[]>`
    SELECT name FROM drop_points ORDER BY location <-> ST_MakePoint(${lng}, ${lat})::geography LIMIT 1`;
  return row?.name ?? 'Unnamed area';
}

export async function hubPlan(input: PlanInput) {
  if (!Number.isInteger(input.k) || input.k < 1 || input.k > 10) throw new AppError(422, 'K_OUT_OF_RANGE', 'Choose 1 to 10 hubs');
  if (!(input.range_km >= 1 && input.range_km <= 15)) throw new AppError(422, 'RANGE_OUT_OF_RANGE', 'Choose a range of 1 to 15 km');
  const [cells, hubs, zones] = await Promise.all([
    demandCells(),
    prisma.$queryRaw<{ id: string; name: string; lat: number; lng: number }[]>`
      SELECT id, name, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM hubs WHERE "isActive"`,
    prisma.$queryRaw<{ zone_type: string; geometry: string }[]>`
      SELECT "zoneType"::text AS zone_type, ST_AsGeoJSON(geometry) AS geometry FROM airspace_zones
      WHERE ("activeFrom" IS NULL OR "activeFrom" <= now()) AND ("activeTo" IS NULL OR "activeTo" > now())`,
  ]);
  if (!cells.length) throw new AppError(422, 'NO_DEMAND_DATA', 'Run the nightly hotspot job first');
  const shapes = zones.map((z) => ({ zone_type: z.zone_type, geometry: JSON.parse(z.geometry) }));
  const plan = await mlFetch<MlPlan>('/ml/v1/hubs/plan', {
    method: 'POST',
    body: JSON.stringify({ ...input, cells, hubs, zones: shapes }),
  }, 25000);
  const named = await Promise.all(plan.hubs.map(async (h) => ({
    ...h,
    area_name: hubs.find((x) => x.id === h.existing_hub_id)?.name ?? (await areaName(h.center.lat, h.center.lng)),
  })));
  return { data_source: 'simulated', k: input.k, ...plan, hubs: named, existing_hubs: hubs, cells, zones: shapes };
}
