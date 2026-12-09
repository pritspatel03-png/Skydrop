import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

// Simple walking factor over straight-line distance (documented in the ticket).
const WALK_FACTOR = 1.3;

// Fallback service area when no polygon is stored (settings 'service_area'):
// a bounding box around the Ahmedabad Municipal Corporation area.
const BBOX = { minLat: 22.9, maxLat: 23.15, minLng: 72.45, maxLng: 72.75 };

interface DropRow {
  id: string; name: string; type: string; lat: number; lng: number;
  hubId: string; hasLocker: boolean; lockerSlots: number;
  serviceable: boolean; unserviceableReason: string | null; openingHours: string | null;
  distM?: number;
}

function toDto(r: DropRow, includeWalking: boolean) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    location: { lat: r.lat, lng: r.lng },
    ...(includeWalking ? { walking_distance_m: Math.round((r.distM ?? 0) * WALK_FACTOR) } : {}),
    hub_id: r.hubId,
    serviceable: r.serviceable,
    unserviceable_reason: r.unserviceableReason,
    opening_hours: r.openingHours,
    locker: r.hasLocker ? { has_locker: true, slots_free: r.lockerSlots } : { has_locker: false, slots_free: 0 },
  };
}

async function inServiceArea(lat: number, lng: number): Promise<boolean> {
  const rows = await prisma.$queryRaw<{ inside: boolean }[]>`
    SELECT ST_Contains(ST_GeomFromGeoJSON(value::text),
                       ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)) AS inside
    FROM settings WHERE key = 'service_area'`;
  if (rows.length && rows[0].inside !== null) return rows[0].inside;
  return lat >= BBOX.minLat && lat <= BBOX.maxLat && lng >= BBOX.minLng && lng <= BBOX.maxLng;
}

export async function nearbyDropPoints(lat: number, lng: number, limit: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new AppError(400, 'INVALID_COORDINATES', 'lat/lng are required and must be valid');
  }
  if (!(await inServiceArea(lat, lng))) {
    throw new AppError(422, 'OUTSIDE_SERVICE_AREA', 'This location is outside the Ahmedabad service area');
  }
  const rows = await prisma.$queryRaw<DropRow[]>`
    SELECT id, name, type::text AS type,
           ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng,
           "hubId", "hasLocker", "lockerSlots", serviceable, "unserviceableReason", "openingHours",
           ST_Distance(location, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography) AS "distM"
    FROM drop_points
    WHERE "isActive" = true
    ORDER BY location <-> ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
    LIMIT ${limit}`;
  return { items: rows.map((r) => toDto(r, true)) };
}

export async function getDropPoint(id: string) {
  const rows = await prisma.$queryRaw<DropRow[]>`
    SELECT id, name, type::text AS type,
           ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng,
           "hubId", "hasLocker", "lockerSlots", serviceable, "unserviceableReason", "openingHours"
    FROM drop_points WHERE id = ${id} AND "isActive" = true`;
  if (!rows.length) throw new AppError(404, 'DROP_POINT_NOT_FOUND', 'Drop point not found');
  return toDto(rows[0], false);
}
