import { getKite } from './kite.js';
// S5-BE-01: weather service + automatic go/no-go holds.
//
// Every 10 min we read the weather (dev override -> Open-Meteo live -> cached
// archive), store an observation, and create/clear an automatic city weather hold
// when it breaches settings.safety_thresholds. Holds are actor=system. In-flight
// drones decide for themselves (AUTONOMY.md): we push the gust to the simulator so
// its >16 m/s failsafe returns them to hub; new take-offs are blocked by dispatch.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { newId } from '../lib/ids.js';
import { simClient } from '../lib/simClient.js';
import { logger } from '../lib/logger.js';

const LOCATION = { lat: 23.03, lng: 72.58 }; // Ahmedabad (matches the order world)
const GUST_RETURN_MPS = 16; // AUTONOMY.md: in-flight drones return above this
const CLEAR_MS = 20 * 60 * 1000; // hold clears after 20 min below thresholds
const POLL_MS = 10 * 60 * 1000;

export interface Thresholds {
  wind_mps: number; gust_mps: number; rain_mm_h: number; temp_c: number; visibility_km: number;
}
const DEFAULT_THRESHOLDS: Thresholds = { wind_mps: 10, gust_mps: 13, rain_mm_h: 2, temp_c: 45, visibility_km: 1 };

export interface Observation {
  observed_at: string; temp_c: number | null; wind_mps: number | null; gust_mps: number | null;
  rain_mm_h: number | null; visibility_km: number | null; source: string;
}
export interface Reason { code: string; message: string }

let lastBreachMs = 0; // when thresholds were last breached (for the 20-min clear)

function weatherDir(): string | null {
  // data/raw/weather lives at the repo root; try a few roots so it works from the
  // api cwd, from dist, and from tests.
  const candidates = [
    fileURLToPath(new URL('../../../../data/raw/weather/', import.meta.url)),
    `${process.cwd()}/../../data/raw/weather/`,
    `${process.cwd()}/data/raw/weather/`,
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

async function fetchObservation(): Promise<Observation | null> {
  const now = new Date().toISOString();
  const dir = weatherDir();
  // 1) Dev override file (scripts/demo/weather.ts), dev only.
  if (process.env.NODE_ENV !== 'production' && dir && existsSync(`${dir}override.json`)) {
    try {
      const o = JSON.parse(readFileSync(`${dir}override.json`, 'utf8'));
      return { observed_at: now, temp_c: o.temperature_c ?? 30, wind_mps: o.wind_speed_ms ?? 0,
        gust_mps: o.wind_gusts_ms ?? 0, rain_mm_h: o.precipitation_mm ?? 0,
        visibility_km: o.visibility_km ?? 10, source: 'override' };
    } catch { /* fall through */ }
  }
  // 2) Open-Meteo live (free, no key).
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LOCATION.lat}&longitude=${LOCATION.lng}`
      + `&current=temperature_2m,wind_speed_10m,wind_gusts_10m,precipitation,visibility&wind_speed_unit=ms`;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
    if (res.ok) {
      const c = ((await res.json()) as { current?: Record<string, number> }).current ?? {};
      return { observed_at: now, temp_c: c.temperature_2m ?? null, wind_mps: c.wind_speed_10m ?? null,
        gust_mps: c.wind_gusts_10m ?? null, rain_mm_h: c.precipitation ?? null,
        visibility_km: c.visibility != null ? c.visibility / 1000 : null, source: 'open-meteo' };
    }
  } catch { /* fall through to cache */ }
  // 3) Cached archive fallback (last hour available).
  if (dir) {
    const cache = weatherCacheFile(dir);
    if (cache) {
      try {
        const h = JSON.parse(readFileSync(cache, 'utf8')).hourly as Record<string, number[]>;
        const i = (h.time?.length ?? 0) - 1;
        if (i >= 0) {
          return { observed_at: now, temp_c: null, wind_mps: h.wind_speed_10m?.[i] ?? null,
            gust_mps: h.wind_gusts_10m?.[i] ?? null, rain_mm_h: h.precipitation?.[i] ?? null,
            visibility_km: null, source: 'cache' };
        }
      } catch { /* give up */ }
    }
  }
  return null;
}

function weatherCacheFile(dir: string): string | null {
  try {
    const f = readdirSync(dir).find((n) => n.startsWith('openmeteo_') && n.endsWith('.json'));
    return f ? `${dir}${f}` : null;
  } catch { return null; }
}

export function evaluate(obs: Observation, th: Thresholds): Reason[] {
  const r: Reason[] = [];
  if (obs.wind_mps != null && obs.wind_mps > th.wind_mps) r.push({ code: 'WIND_HIGH', message: `Wind ${obs.wind_mps} m/s (limit ${th.wind_mps})` });
  if (obs.gust_mps != null && obs.gust_mps > th.gust_mps) r.push({ code: 'WIND_GUST_HIGH', message: `Gusts ${obs.gust_mps} m/s (limit ${th.gust_mps})` });
  if (obs.rain_mm_h != null && obs.rain_mm_h > th.rain_mm_h) r.push({ code: 'RAIN_HIGH', message: `Rain ${obs.rain_mm_h} mm/h (limit ${th.rain_mm_h})` });
  if (obs.temp_c != null && obs.temp_c > th.temp_c) r.push({ code: 'TEMP_HIGH', message: `Temp ${obs.temp_c}°C (limit ${th.temp_c})` });
  if (obs.visibility_km != null && obs.visibility_km < th.visibility_km) r.push({ code: 'VISIBILITY_LOW', message: `Visibility ${obs.visibility_km} km (limit ${th.visibility_km})` });
  return r;
}

async function loadThresholds(): Promise<Thresholds> {
  const row = await prisma.setting.findUnique({ where: { key: 'safety_thresholds' } });
  return { ...DEFAULT_THRESHOLDS, ...((row?.value as Partial<Thresholds>) ?? {}) };
}

async function activeHolds() {
  const now = new Date();
  return prisma.hold.findMany({
    where: { active: true, startsAt: { lte: now }, AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] },
    orderBy: { startsAt: 'desc' },
  });
}

/** True if a weather/manual/kite hold currently covers this hub (city or that hub). */
export async function isHoldActiveForHub(hubId: string): Promise<boolean> {
  const holds = await activeHolds();
  return holds.some((h) => h.scope === 'city' || (h.scope === 'hub' && h.hubId === hubId));
}

/** One poll cycle: read weather, store it, auto create/clear the city weather hold. */
export async function recordAndEvaluate(): Promise<void> {
  const obs = await fetchObservation();
  if (!obs) return;
  await prisma.weatherObservation.create({
    data: { observedAt: new Date(obs.observed_at), tempC: obs.temp_c, windMps: obs.wind_mps,
      gustMps: obs.gust_mps, rainMmH: obs.rain_mm_h, visibilityKm: obs.visibility_km, source: obs.source },
  });
  // Push the gust to the simulator so its >16 m/s failsafe returns in-flight drones.
  // Fire-and-forget: the simulator must never block or delay the hold evaluation.
  if (obs.gust_mps != null) {
    void simClient.setWeather?.(obs.gust_mps).catch(() => { /* simulator optional */ });
  }
  const th = await loadThresholds();
  const reasons = evaluate(obs, th);
  const [weatherHold] = (await activeHolds()).filter((h) => h.type === 'weather');
  const now = new Date();
  if (reasons.length) {
    lastBreachMs = now.getTime();
    if (!weatherHold) {
      await prisma.hold.create({
        data: { id: newId('hld'), type: 'weather', scope: 'city', hubId: null,
          reason: reasons[0].message, startsAt: now, active: true },
      });
      logger.info({ reasons }, 'weather hold opened (actor=system)');
    }
  } else if (weatherHold && lastBreachMs && now.getTime() - lastBreachMs >= CLEAR_MS) {
    await prisma.hold.update({ where: { id: weatherHold.id }, data: { active: false, endsAt: now } });
    logger.info({ holdId: weatherHold.id }, 'weather hold cleared automatically');
  }
}

export async function getSafetyStatus(role: string, hubId?: string): Promise<Record<string, unknown>> {
  const holds = (await activeHolds()).filter(h => !hubId || h.scope === 'city' || h.hubId === hubId);
  const latest = await prisma.weatherObservation.findFirst({ orderBy: { observedAt: 'desc' } });
  const th = await loadThresholds();
  const obs: Observation | null = latest && {
    observed_at: latest.observedAt.toISOString(), temp_c: latest.tempC, wind_mps: latest.windMps,
    gust_mps: latest.gustMps, rain_mm_h: latest.rainMmH, visibility_km: latest.visibilityKm, source: latest.source ?? 'db',
  };
  const reasons = obs ? evaluate(obs, th) : [];
  const flyingAllowed = holds.length === 0 && reasons.length === 0;
  const kite = await getKite();
  if (role === 'customer' || role === 'hub_staff') {
    const until = holds.find((h) => h.endsAt)?.endsAt;
    return { flying_allowed: flyingAllowed && !kite.active_now,
      kite_mode: { enabled: kite.enabled, active_now: kite.active_now, blocked_until: kite.blocked_until, message: kite.message },
      message: kite.active_now ? kite.message : flyingAllowed ? 'Drone delivery is available.'
        : `Drone delivery is paused for safety${until ? `, expected back by ${until.toISOString()}` : ''}. Bikes are delivering.` };
  }
  return {
    flying_allowed: flyingAllowed,
    thresholds: th,
    reasons: reasons.map((r) => ({ ...r, since: obs?.observed_at })),
    weather: obs && { temp_c: obs.temp_c, wind_mps: obs.wind_mps, gust_mps: obs.gust_mps,
      rain_mm_h: obs.rain_mm_h, visibility_km: obs.visibility_km, updated_at: obs.observed_at },
    kite_mode: { enabled: kite.enabled, active_now: kite.active_now, blocked_hours: kite.blocked_hours },
    active_holds: holds.map((h) => ({ id: h.id, type: h.type, scope: h.scope, hub_id: h.hubId,
      reason: h.reason, starts_at: h.startsAt.toISOString(), ends_at: h.endsAt?.toISOString() ?? null })),
  };
}

export async function createHold(
  input: { scope: string; hub_id?: string; reason: string; ends_at?: string },
  userId: string,
): Promise<Record<string, unknown>> {
  if (input.scope !== 'city' && input.scope !== 'hub') throw new AppError(422, 'INVALID_SCOPE', 'scope must be city or hub');
  if (input.scope === 'hub' && !input.hub_id) throw new AppError(422, 'HUB_ID_REQUIRED', 'hub_id is required for a hub hold');
  if (typeof input.reason !== 'string' || !input.reason.trim()) throw new AppError(422,'REASON_REQUIRED','Enter a reason');
  const now = new Date();
  const h = await prisma.hold.create({
    data: { id: newId('hld'), type: 'manual', scope: input.scope as 'city' | 'hub',
      hubId: input.scope === 'hub' ? input.hub_id! : null, reason: input.reason,
      startsAt: now, endsAt: input.ends_at ? new Date(input.ends_at) : null, createdBy: userId, active: true },
  });
  return { id: h.id, type: h.type, scope: h.scope, hub_id: h.hubId, reason: h.reason,
    starts_at: h.startsAt.toISOString(), ends_at: h.endsAt?.toISOString() ?? null };
}

export async function deleteHold(id: string): Promise<void> {
  const h = await prisma.hold.findUnique({ where: { id } });
  if (!h || !h.active) throw new AppError(404, 'HOLD_NOT_FOUND', 'Hold not found');
  if (h.type === 'weather') throw new AppError(409, 'WEATHER_HOLD_AUTO', 'Weather holds clear automatically and cannot be deleted');
  await prisma.hold.update({ where: { id }, data: { active: false, endsAt: new Date() } });
}

export function startWeatherPoll(): NodeJS.Timeout {
  void recordAndEvaluate();
  return setInterval(() => void recordAndEvaluate(), POLL_MS);
}

export const _internals = { GUST_RETURN_MPS, DEFAULT_THRESHOLDS, setLastBreach: (ms: number) => { lastBreachMs = ms; } };
