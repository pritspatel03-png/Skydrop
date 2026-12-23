// S9-BE-01..04: SOS requests, dispatch, owner and timers, hospitals.
// Rules that never bend: never block, charge or rank a request; never give the
// public an arrival time; drones pass every normal safety check.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Prisma, SosRequest, SosVehicle } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { redis } from '../lib/redis.js';
import { publish } from '../lib/events.js';
import { hubStaff, push } from './push.js';
import { serial } from '../lib/serial.js';
import { newId } from '../lib/ids.js';
import { logger } from '../lib/logger.js';
import { maskPhone } from '../lib/mask.js';
import { simClient, type SimDriver } from '../lib/simClient.js';
import { lineString, type LatLng } from './airspace.js';
import { chooseDrone } from './droneChoice.js';
import { canFly, modes } from './opsDashboard.js';
import { kiteBlocks } from './kite.js';
import { isHoldActiveForHub } from './safety.js';
import { bikeRoute } from './compare.js';
import { hubOpen } from './delivery.js';

let driver: SimDriver = simClient;
export function setSosDriver(d: SimDriver) {
  driver = d;
}

export interface SosItem {
  id: string; name: string; public: boolean; weightG: number; coldBox: boolean; blurb: string;
}
export const SOS_ITEMS: SosItem[] = [
  { id: 'aed', name: 'AED', public: true, weightG: 1500, coldBox: false, blurb: 'A machine that can restart a heart. It speaks the steps.' },
  { id: 'first_aid_kit', name: 'First-aid kit', public: true, weightG: 800, coldBox: false, blurb: 'Bandages, dressings and gloves.' },
  { id: 'foil_blanket', name: 'Foil blanket', public: true, weightG: 100, coldBox: false, blurb: 'Keeps a person warm.' },
  { id: 'face_shield', name: 'Face shield', public: true, weightG: 50, coldBox: false, blurb: 'A barrier for rescue breaths.' },
  { id: 'red_cells', name: 'Red cells', public: false, weightG: 1200, coldBox: true, blurb: 'Blood product, in a cold box.' },
  { id: 'samples', name: 'Lab samples', public: false, weightG: 500, coldBox: true, blurb: 'Samples between sites.' },
  { id: 'sterile_supplies', name: 'Sterile supplies', public: false, weightG: 1000, coldBox: false, blurb: 'Sealed sterile packs.' },
];
const item = (id: string) => SOS_ITEMS.find((i) => i.id === id);

const OPEN = ['received', 'owned', 'moving', 'arrived', 'in_hand'];
const WAITING = ['received', 'owned'];
/** Allowed state changes; anything else is 409 ILLEGAL_STATE. */
export const SOS_MOVES: Record<string, string[]> = {
  received: ['owned', 'cancelled', 'cannot_deliver'],
  owned: ['moving', 'in_hand', 'cancelled', 'cannot_deliver'],
  moving: ['arrived', 'in_hand', 'cancelled', 'cannot_deliver'],
  arrived: ['in_hand', 'cancelled', 'cannot_deliver'],
  in_hand: ['closed'],
  closed: [], cancelled: [], cannot_deliver: [],
};

export const SOS_TIMER_DEFAULTS = {
  alert_every_s: 15, escalate_s: 30, tell_s: 60, stall_s: 90, stale_s: 30,
  max_km: 10, drop_point_m: 500, merge_min: 10, merge_m: 150, flag_per_hour: 3,
};
async function settings() {
  const row = await prisma.setting.findUnique({ where: { key: 'sos_timers' } });
  return { ...SOS_TIMER_DEFAULTS, ...((row?.value as object | undefined) ?? {}) };
}

export function metres(a: LatLng, b: LatLng) {
  const r = Math.PI / 180;
  const s = Math.sin(((b.lat - a.lat) * r) / 2) ** 2
    + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(s));
}

export const isDemo = () => config.DEMO_MODE || !config.SOS_PARTNER_APPROVED;

// ---- duty: a hub is on duty while its app keeps saying so --------------------
export async function setDuty(hubId: string, on: boolean) {
  if (on) await redis.set(`sos:duty:${hubId}`, '1', 'EX', 90);
  else await redis.del(`sos:duty:${hubId}`);
}
export async function anyOnDuty() {
  const hubs = await prisma.hub.findMany({ where: { isActive: true }, select: { id: true } });
  for (const h of hubs) if (await redis.get(`sos:duty:${h.id}`)) return true;
  return false;
}

export async function sosConfig() {
  return {
    requests: config.SOS_REQUESTS_ENABLED && (await anyOnDuty()),
    demo: isDemo(),
    emergency_number: config.EMERGENCY_NUMBER,
    hub_phone: config.SOS_HUB_PHONE || null,
    items: SOS_ITEMS.filter((i) => i.public).map((i) => ({ id: i.id, name: i.name, blurb: i.blurb })),
  };
}

// ---- access token for signed-out people --------------------------------------
const mac = (s: string) => createHmac('sha256', config.JWT_SECRET).update('sos:' + s).digest('hex');
/** `readOnly` is for a caller who only matched an earlier send: they may follow it, not change it. */
export function accessToken(id: string, readOnly = false, now = Date.now()) {
  const exp = now + 24 * 3600_000;
  return `${exp}.${mac(`${id}:${exp}${readOnly ? ':ro' : ''}`)}`;
}
export function validToken(id: string, token: string | undefined, write = false, now = Date.now()) {
  const [exp, sig] = (token ?? '').split('.');
  if (!exp || !sig || Number(exp) < now || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const is = (suffix: string) => timingSafeEqual(Buffer.from(sig), Buffer.from(mac(`${id}:${exp}${suffix}`)));
  return is('') || (!write && is(':ro'));
}

// ---- events, push channels, timers --------------------------------------------
type Db = Prisma.TransactionClient;
const log = (db: Db, requestId: string, what: string, actor = 'system', detail?: object, at = new Date()) =>
  db.sosEvent.create({ data: { requestId, actor, what, detail: detail as Prisma.InputJsonValue | undefined, at } });

// Messages carry ids and states only: never a place, phone, item or hospital reference.
async function notify(r: { id: string; hubId: string | null; status: string }, type = 'sos') {
  const msg = { type, id: r.id, status: r.status };
  await publish(`sos:${r.id}`, msg);
  if (r.hubId) await publish(`hub:${r.hubId}`, msg);
  await publish('ops', msg);
}

async function find(id: string, db: Db = prisma) {
  const r = await db.sosRequest.findUnique({ where: { id } });
  if (!r) throw new AppError(404, 'SOS_NOT_FOUND', 'Request not found');
  return r;
}

async function move(db: Db, r: SosRequest, to: string, actor: string, extra: Prisma.SosRequestUpdateInput = {}, now = new Date()) {
  if (!SOS_MOVES[r.status]?.includes(to)) {
    throw new AppError(409, 'ILLEGAL_STATE', `Cannot change from ${r.status} to ${to}`, { status: r.status });
  }
  const done = await db.sosRequest.updateMany({
    where: { id: r.id, status: r.status },
    data: { status: to, progressAt: now, ...(SOS_MOVES[to].length ? {} : { closedAt: now }), ...extra } as never,
  });
  if (!done.count) throw new AppError(409, 'ILLEGAL_STATE', 'The request changed, try again');
  await log(db, r.id, to, actor, undefined, now);
  if (NEWS[to] && r.userId) push([r.userId], 'customer', { title: 'SkyDrop SOS', body: NEWS[to], data: { kind: 'sos', id: r.id }, sos: true });
  if (!SOS_MOVES[to].length || to === 'in_hand') {
    await db.sosTimer.updateMany({ where: { requestId: r.id, doneAt: null }, data: { doneAt: now } });
  }
  return { ...r, status: to };
}

// ---- create --------------------------------------------------------------------
export interface CreateInput {
  item_id: string; call_choice?: 'called' | 'someone_calling' | 'cannot_call';
  place: { lat: number; lng: number; accuracy_m?: number; label?: string };
  landmark?: string; phone?: string;
}

// A limit that queues instead of refusing: a flood slows down, a real request still gets in.
// Below the connection pool: a waiting create must not starve the one that is dispatching.
const LANES = 4;
let busy = 0;
const waiting: (() => void)[] = [];
async function queued<T>(fn: () => Promise<T>): Promise<T> {
  while (busy >= LANES) await new Promise<void>((r) => waiting.push(r));
  busy++;
  try { return await fn(); } finally { busy--; waiting.shift()?.(); }
}
let recent: number[] = [];

async function nextId(db: Db) {
  const [{ n }] = await db.$queryRaw<{ n: bigint }[]>`SELECT nextval('sos_no') AS n`;
  return `SOS-${String(n).padStart(4, '0')}`;
}

export async function createRequest(
  input: CreateInput, idemKey: string, userId: string | null, now = new Date(),
): Promise<{ request: SosRequest; created: boolean; readOnly?: boolean }> {
  if (!config.SOS_REQUESTS_ENABLED) throw new AppError(403, 'SOS_OFF', 'SOS requests are off. Call the emergency number.');
  const it = item(input.item_id);
  if (!it?.public) throw new AppError(422, 'ITEM_NOT_FOR_PUBLIC', 'This item is not available to the public');
  const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  const phone = user?.phone ?? input.phone;
  if (!phone) throw new AppError(422, 'PHONE_REQUIRED', 'Enter a phone number so the hub can ring you');
  const cfg = await settings();
  const key = `${mac(userId ?? phone).slice(0, 32)}:${idemKey}`; // no phone number in the stored key

  const result = await queued(() => prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${phone}))`;
    const same = await tx.sosRequest.findUnique({ where: { idemKey: key } });
    if (same) return { request: same, created: false, readOnly: false };
    const mine = await tx.sosRequest.findMany({
      where: { phone, sentAt: { gt: new Date(now.getTime() - 3600_000) } }, orderBy: { sentAt: 'desc' },
    });
    // A phone number is not proof of who is asking. Signed in: your own request. Signed out: only an
    // identical send (same item, pin and landmark), and that caller may look but not change it.
    const open = mine.find((r) => OPEN.includes(r.status) && r.itemId === it.id && r.lat != null
      && now.getTime() - r.sentAt.getTime() <= cfg.merge_min * 60_000
      && (userId
        ? r.userId === userId && metres({ lat: r.lat, lng: r.lng! }, input.place) <= cfg.merge_m
        : r.userId === null && r.lat === input.place.lat && r.lng === input.place.lng
          && (r.landmark ?? '') === (input.landmark ?? '')));
    if (open) {
      await log(tx, open.id, 'repeat_tap', 'requester', undefined, now);
      const request = input.call_choice === 'cannot_call' && !open.ringBack
        ? await tx.sosRequest.update({ where: { id: open.id }, data: { ringBack: true, callChoice: 'cannot_call' } })
        : open;
      return { request, created: false, readOnly: !userId };
    }
    const request = await tx.sosRequest.create({ data: {
      id: await nextId(tx), itemId: it.id, lat: input.place.lat, lng: input.place.lng,
      placeLabel: input.place.label, accuracyM: input.place.accuracy_m, landmark: input.landmark,
      callChoice: input.call_choice, ringBack: input.call_choice === 'cannot_call',
      phone, userId, firstName: user?.name?.split(' ')[0], idemKey: key, demo: isDemo(),
      // Flagged for a person, never refused.
      flagged: mine.length >= cfg.flag_per_hour, sentAt: now, progressAt: now,
    } });
    await log(tx, request.id, 'received', 'requester', { call_choice: input.call_choice }, now);
    return { request, created: true, readOnly: false };
  }, { maxWait: 30_000, timeout: 15_000 }));

  if (!result.created) {
    // A retry after a failed dispatch must still send help.
    const r = result.request;
    return r.status === 'received' && !r.hubId && now.getTime() - r.sentAt.getTime() > 10_000 ? { ...result, request: await start(r.id, now) } : result;
  }
  recent = [...recent.filter((t) => t > now.getTime() - 60_000), now.getTime()];
  if (recent.length === 30) await publish('ops', { type: 'alert', level: 'warning', code: 'SOS_VOLUME', message: 'Unusual number of SOS requests' });
  return { request: await start(result.request.id, now), created: true };
}

/** Dispatch, start the timers and ring the hub. */
const start = (id: string, now: Date) => serial('dispatch', async () => {
  await dispatch(id, now);
  const r = await find(id);
  if (await prisma.sosTimer.count({ where: { requestId: id } })) return r;
  if (r.status === 'cannot_deliver') await alertHub(r, now); // someone should still ring them
  else if (SOS_MOVES[r.status].length) {
    const cfg = await settings();
    await prisma.sosTimer.createMany({ data: ([
      ['alert', cfg.alert_every_s], ['escalate', cfg.escalate_s], ['tell_user', cfg.tell_s], ['stall', cfg.stall_s],
    ] as const).map(([kind, s]) => ({ id: newId('tmr'), requestId: id, kind, dueAt: new Date(now.getTime() + s * 1000) })) });
    await alertHub(r, now);
  }
  await notify(r);
  return r;
});

async function alertHub(r: SosRequest, now: Date) {
  await log(prisma, r.id, 'alert', 'system', { hub: r.hubId }, now);
  await notify(r, 'sos_alert');
  if (r.hubId) pushHub(r.hubId, r.id);
}
const pushHub = (hubId: string, id: string) =>
  push(hubStaff(hubId), 'hub', { title: 'SOS request', body: `${id} is waiting. Open the app now.`, data: { kind: 'sos', id }, sos: true });

// What the person who asked is told. States only: never a time.
const NEWS: Record<string, string> = {
  owned: 'Someone at the hub has your request.', moving: 'Help is on the way.', arrived: 'It has reached you.',
  cannot_deliver: 'We cannot bring it. Call the emergency number.',
};

// ---- dispatch -------------------------------------------------------------------
interface Point { id: string; lat: number; lng: number }

async function hubsNear(at: LatLng, maxKm: number, now: Date) {
  const rows = await prisma.$queryRaw<(Point & { openingTime: Date; closingTime: Date; isActive: boolean })[]>`
    SELECT id, ST_Y(location::geometry) lat, ST_X(location::geometry) lng, "openingTime", "closingTime", "isActive"
    FROM hubs WHERE "isActive"`;
  return rows.filter((h) => metres(h, at) <= maxKm * 1000 && hubOpen(h, now, config.DEMO_MODE))
    .sort((a, b) => metres(a, at) - metres(b, at));
}

async function dropPointNear(hubId: string, at: LatLng, maxM: number, db: Db) {
  const [dp] = await db.$queryRaw<(Point & { name: string })[]>`
    SELECT id, name, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM drop_points
    WHERE "hubId"=${hubId} AND "isActive" AND serviceable
      AND ST_DWithin(location, ST_MakePoint(${at.lng}, ${at.lat})::geography, ${maxM})
    ORDER BY location <-> ST_MakePoint(${at.lng}, ${at.lat})::geography LIMIT 1`;
  return dp;
}

/** A drone for this trip, or why not. SOS never skips a flight check. */
async function eligibleDrone(db: Db, hubId: string, dpId: string | undefined, weightG: number, now: Date) {
  if (!(await modes()).drones_enabled || !(await canFly(db))) return { why: 'DRONES_OFF' };
  if (await isHoldActiveForHub(hubId)) return { why: 'WEATHER_HOLD' };
  if (!dpId) return { why: 'NO_DROP_POINT' };
  if (await kiteBlocks(dpId, now)) return { why: 'KITE_HOURS' };
  const pick = () => chooseDrone(hubId, dpId, weightG, db, true,
    { keepForSos: false, reservePct: config.SOS_BATTERY_RESERVE_PCT });
  let choice = await pick();
  if (!choice.drone && choice.path) {
    // An order still on the ground can wait; a loaded drone in the air is never touched.
    const [planned] = await db.$queryRaw<{ id: string; droneId: string; orderId: string }[]>`
      SELECT f.id, f."droneId", f."orderId" FROM flights f JOIN drones d ON d.id=f."droneId"
      JOIN orders o ON o.id=f."orderId"
      WHERE d."hubId"=${hubId} AND d.status='assigned' AND f.status='planned' AND o.status <> 'in_flight' LIMIT 1`;
    if (planned) {
      await db.$executeRaw`UPDATE flights SET status='aborted', "abortReason"='needed for SOS', "endedAt"=now() WHERE id=${planned.id}`;
      await db.$executeRaw`UPDATE drones SET status='idle' WHERE id=${planned.droneId}`;
      await db.orderEvent.create({ data: { orderId: planned.orderId, status: 'accepted', actorType: 'system', note: 'your order waits: the drone is needed for an emergency' } });
      await publish('order:' + planned.orderId, { type: 'order_delayed', order_id: planned.orderId, reason: 'SOS' });
      choice = await pick();
    }
  }
  if (choice.drone) return { drone: choice.drone, path: choice.path! };
  return { why: !choice.path ? 'NO_FLY_ZONE' : choice.next ? 'LOW_BATTERY' : 'NO_DRONE' };
}

async function idleRider(db: Db, hubId: string, keepOne: boolean) {
  const [r] = await db.$queryRaw<{ id: string; name: string }[]>`
    SELECT id, name FROM riders WHERE "hubId"=${hubId} AND status='idle' AND vehicle <> 'walker'
      AND ("shiftStart" IS NULL OR "shiftStart"<=now()) AND ("shiftEnd" IS NULL OR "shiftEnd">now())
    ORDER BY "deliveriesToday", id LIMIT 1 OFFSET ${keepOne ? 1 : 0} FOR UPDATE SKIP LOCKED`;
  return r;
}

/** Assigns both vehicles in one transaction; says "can't bring" at once when nothing can go. */
export async function dispatch(id: string, now = new Date()) {
  const r = await find(id);
  const it = item(r.itemId)!;
  const cfg = await settings();
  const hospital = r.kind === 'hospital';
  const sites = hospital
    ? await prisma.orgSite.findMany({ where: { id: { in: [r.fromSiteId!, r.toSiteId!] } } }) : [];
  const origin = hospital ? sites.find((s) => s.id === r.fromSiteId)! : { lat: r.lat!, lng: r.lng! };
  const target = hospital ? sites.find((s) => s.id === r.toSiteId)! : origin;
  // A hub with someone on duty comes first; an unstaffed one is only the fallback.
  const near = await hubsNear(origin, cfg.max_km, now);
  const staffed = await Promise.all(near.map(async (h) => Boolean(await redis.get(`sos:duty:${h.id}`))));
  const hubs = [...near.filter((_, i) => staffed[i]), ...near.filter((_, i) => !staffed[i])];

  await prisma.$transaction(async (tx) => {
    // One dispatch at a time: oldest first, nobody is ranked.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(9009)`;
    if (await tx.sosVehicle.count({ where: { requestId: id, status: { in: ['assigned', 'moving'] } } })) return;
    let failure = hubs.length ? 'NO_VEHICLE' : 'OUT_OF_AREA';
    let reserveOnly = false;
    for (const hub of hubs) {
      const kits = it.public ? await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM sos_kits WHERE "hubId"=${hub.id} AND "itemId"=${it.id} AND status='ready'
        ORDER BY id LIMIT 2 FOR UPDATE SKIP LOCKED` : [];
      if (it.public && !kits.length) { failure = 'NO_KIT'; continue; }
      const dp = await dropPointNear(hub.id, target, cfg.drop_point_m, tx);
      const rider = await idleRider(tx, hub.id, hospital);
      // With one kit, it goes to the vehicle that can reach the person themselves.
      const riderKit = it.public ? kits[0]?.id : null;
      const droneKit = it.public ? kits[1]?.id ?? (rider ? undefined : kits[0]?.id) : null;
      // shortcut: a drone cannot land and load at a pickup site yet, so hospital items go by road.
      // No kit for a drone: do not look for one, which could cancel a waiting order's flight for nothing.
      const air: { drone?: { id: string; name: string }; why?: string } = hospital ? { why: 'NO_DRONE_PICKUP' }
        : droneKit ? await eligibleDrone(tx, hub.id, dp?.id, it.weightG, now) : {};
      const drone = air.drone;
      if (!rider && !drone) {
        failure = ['WEATHER_HOLD', 'KITE_HOURS'].includes(air.why ?? '') ? 'WEATHER_AND_NO_RIDER' : 'NO_VEHICLE';
        reserveOnly ||= hospital && Boolean(await idleRider(tx, hub.id, false));
        continue;
      }
      const person = hospital ? (sites.find((s) => s.id === r.toSiteId)!.name) : 'you';
      if (air.why) await log(tx, id, 'drone_refused', 'system', { reason: air.why }, now);
      if (drone) {
        await tx.$executeRaw`UPDATE drones SET status='assigned', "updatedAt"=now() WHERE id=${drone.id}`;
        await tx.sosVehicle.create({ data: { id: newId('veh'), requestId: id, kind: 'drone', vehicleId: drone.id, name: drone.name,
          goesTo: dp!.name, destLat: dp!.lat, destLng: dp!.lng, dropPointId: dp!.id, kitId: hospital ? 'box' : droneKit } });
      }
      if (rider) {
        await tx.rider.update({ where: { id: rider.id }, data: { status: 'en_route' } });
        await tx.sosVehicle.create({ data: { id: newId('veh'), requestId: id, kind: 'rider', vehicleId: rider.id,
          name: rider.name.split(' ')[0], goesTo: person, destLat: target.lat, destLng: target.lng,
          // A hospital consignment exists once: the rider only follows while a drone holds the box.
          kitId: hospital ? (drone ? null : 'box') : riderKit } });
      }
      const used = [drone && !hospital ? droneKit : null, rider && !hospital ? riderKit : null].filter((k): k is string => Boolean(k));
      if (used.length) await tx.sosKit.updateMany({ where: { id: { in: used } }, data: { status: 'assigned' } });
      await tx.sosRequest.update({ where: { id }, data: { hubId: hub.id } });
      await log(tx, id, 'assigned', 'system', { drone: drone?.id, rider: rider?.id }, now);
      return;
    }
    if (reserveOnly) {
      // The last public reserve goes to a hospital only when a supervisor says so.
      await tx.sosRequest.update({ where: { id }, data: { hubId: hubs[0]?.id } });
      await log(tx, id, 'reserve_needed', 'system', undefined, now);
      await publish('ops', { type: 'alert', level: 'critical', code: 'SOS_RESERVE_NEEDED', id });
      return;
    }
    await tx.sosRequest.update({ where: { id }, data: { hubId: hubs[0]?.id, reason: failure } });
    await move(tx, { ...(await find(id, tx)) }, 'cannot_deliver', 'system', {}, now);
  }, { maxWait: 30_000, timeout: 15_000 });
}

// ---- release ----------------------------------------------------------------------
async function setVehicle(db: Db, v: SosVehicle, status: 'released' | 'aborted') {
  await db.sosVehicle.update({ where: { id: v.id }, data: { status } });
  if (v.kind === 'rider') {
    await db.rider.update({ where: { id: v.vehicleId }, data: { status: 'idle' } });
  } else if (v.status === 'assigned') {
    await db.$executeRaw`UPDATE drones SET status='idle', "updatedAt"=now() WHERE id=${v.vehicleId}`;
  }
  if (v.kitId && v.kitId !== 'box') await db.sosKit.update({ where: { id: v.kitId }, data: { status: 'ready' } });
}

async function releaseAll(requestId: string) {
  await useArrivedKits(requestId);
  const vehicles = await prisma.sosVehicle.findMany({ where: { requestId, status: { in: ['assigned', 'moving'] } } });
  for (const v of vehicles) {
    await setVehicle(prisma, v, 'released');
    if (v.kind === 'drone' && v.status === 'moving') {
      await driver.command(v.vehicleId, 'return_to_hub').catch(() => logger.warn({ requestId }, 'drone return command failed'));
    }
  }
}

// A kit that reached someone is used, not waiting: the hub restocks it after checking it.
async function useArrivedKits(requestId: string) {
  const gone = await prisma.sosVehicle.findMany({ where: { requestId, status: 'arrived', kitId: { not: null } } });
  await prisma.sosKit.updateMany({ where: { id: { in: gone.map((v) => v.kitId!) }, status: 'assigned' }, data: { status: 'used' } });
}

export async function restockKit(kitId: string, staff: Staff) {
  const kit = await prisma.sosKit.findUnique({ where: { id: kitId } });
  if (!kit || (staff.role === 'hub_staff' && kit.hubId !== staff.hubId)) throw new AppError(404, 'KIT_NOT_FOUND', 'Kit not found at this hub');
  if (kit.status === 'assigned') throw new AppError(409, 'ILLEGAL_STATE', 'This kit is out on a request');
  await prisma.sosKit.update({ where: { id: kitId }, data: { status: 'ready' } });
  await prisma.auditLog.create({ data: { actorUserId: staff.id, action: 'sos_kit_checked', entity: 'sos_kit', entityId: kitId } });
}

// ---- requester actions ---------------------------------------------------------------
export const cancelRequest = (id: string, actor = 'requester') => serial(id, async () => {
  const r = await find(id);
  await move(prisma, r, 'cancelled', actor);
  await releaseAll(id);
  await notify({ ...r, status: 'cancelled' });
});

export async function patchPlace(id: string, place: CreateInput['place'], landmark: string | undefined, now = new Date()) {
  const r = await find(id);
  if (!OPEN.includes(r.status)) throw new AppError(409, 'ILLEGAL_STATE', 'This request is finished');
  await prisma.sosRequest.update({ where: { id }, data: { lat: place.lat, lng: place.lng,
    accuracyM: place.accuracy_m, placeLabel: place.label ?? r.placeLabel, landmark: landmark ?? r.landmark } });
  // Riders get the new place. A drone in the air is not steered.
  const riders = await prisma.sosVehicle.findMany({ where: { requestId: id, kind: 'rider', status: { in: ['assigned', 'moving'] } } });
  for (const v of riders) {
    await prisma.sosVehicle.update({ where: { id: v.id }, data: { destLat: place.lat, destLng: place.lng } });
    if (v.status === 'moving') await launchRider({ ...v, destLat: place.lat, destLng: place.lng }, { lat: v.lat!, lng: v.lng! }, now);
  }
  await log(prisma, id, 'place_changed', 'requester', undefined, now);
  await notify(r);
}

// ---- hub actions -------------------------------------------------------------------------
export interface Staff { id: string; role: string; hubId: string | null }

async function forHub(id: string, staff: Staff) {
  const r = await find(id);
  const supervisor = staff.role === 'admin' || staff.role === 'dispatcher';
  // The next hub may step in once the request has been escalated to it.
  const escalated = staff.hubId ? await prisma.sosEvent.findFirst({
    where: { requestId: id, what: 'escalated', detail: { path: ['next_hub'], equals: staff.hubId } } }) : null;
  if (!supervisor && r.hubId !== staff.hubId && !escalated) throw new AppError(403, 'NOT_HUB_STAFF', 'This request belongs to another hub');
  return r;
}
const nameOf = async (userId: string) =>
  (await prisma.user.findUnique({ where: { id: userId } }))?.name?.split(' ')[0] ?? 'Hub staff';

export async function acknowledge(id: string, staff: Staff, now = new Date()) {
  const r = await forHub(id, staff);
  if (!OPEN.includes(r.status) && r.status !== 'cannot_deliver') throw new AppError(409, 'ILLEGAL_STATE', 'This request is finished');
  const name = await nameOf(staff.id);
  // Atomic: the first person becomes the owner, or the person it was offered to.
  const won = await prisma.sosRequest.updateMany({
    where: { id, OR: [{ ownerId: null }, { offeredToId: staff.id }] },
    data: { ownerId: staff.id, ownerName: name, ownedAt: now, offeredToId: null, progressAt: now },
  });
  if (!won.count) {
    const cur = await find(id);
    if (cur.ownerId !== staff.id) throw new AppError(409, 'ALREADY_OWNED', `${cur.ownerName} has this request`, { owner: cur.ownerName });
    return;
  }
  await log(prisma, id, 'acknowledged', staff.id, undefined, now);
  if (r.status === 'received') await move(prisma, await find(id), 'owned', staff.id, {}, now);
  await notify(await find(id));
}

export async function handOver(id: string, staff: Staff, toStaffId: string) {
  const r = await forHub(id, staff);
  if (r.ownerId !== staff.id) throw new AppError(409, 'ALREADY_OWNED', `${r.ownerName ?? 'Nobody'} has this request`, { owner: r.ownerName });
  const to = await prisma.user.findUnique({ where: { id: toStaffId } });
  if (!to || to.hubId !== r.hubId || to.role !== 'hub_staff') throw new AppError(403, 'NOT_HUB_STAFF', 'Choose a person at this hub');
  // Ownership does not move until they accept (acknowledge).
  await prisma.sosRequest.update({ where: { id }, data: { offeredToId: to.id } });
  await log(prisma, id, 'hand_over_offered', staff.id, { to: to.id });
  await notify(r);
}

async function launchDrone(r: SosRequest, v: SosVehicle, now: Date) {
  const flightId = newId('flt');
  const [hub] = await prisma.$queryRaw<Point[]>`SELECT id, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM hubs WHERE id=${r.hubId}`;
  const weightG = item(r.itemId)!.weightG;
  const choice = await (await import('./droneChoice.js')).routeFor(r.hubId!, v.dropPointId!, weightG);
  if (!choice || await isHoldActiveForHub(r.hubId!) || await kiteBlocks(v.dropPointId!, now)) {
    return droneFailed(r, v, choice ? 'WEATHER_HOLD' : 'NO_FLY_ZONE');
  }
  const path = choice.points;
  const d = await prisma.drone.findUniqueOrThrow({ where: { id: v.vehicleId } });
  await prisma.$executeRawUnsafe(
    `INSERT INTO flights (id,"orderId","droneId",route,"returnRoute","distanceKm","plannedDurationS","cruiseAltM",status,phase,"startedAt","createdAt")
     VALUES ($1,$2,$3, ST_GeogFromText($4), ST_GeogFromText($5), $6, $7, 55, 'in_progress','takeoff', now(), now())`,
    flightId, r.id, d.id, lineString(path), lineString([...path].reverse()),
    choice.distanceM / 1000, Math.round(choice.distanceM / 15 + 49));
  await prisma.$executeRaw`UPDATE drones SET status='in_flight_out', "flightsCount"="flightsCount"+1, "updatedAt"=now() WHERE id=${d.id}`;
  await prisma.sosVehicle.update({ where: { id: v.id }, data: { status: 'moving', flightId, startedAt: now, positionAt: now,
    lat: hub.lat, lng: hub.lng, route: path.map((p) => ({ lat: p.lat, lng: p.lng })) } });
  const at = (p: LatLng) => ({ lat: p.lat, lng: p.lng, alt_m: 55 });
  try {
    await driver.startFlight({
      flight_id: flightId, drone_id: d.id, start: { lat: hub.lat, lng: hub.lng },
      waypoints: path.slice(1).map(at), return_waypoints: [...path].reverse().slice(1).map(at),
      cruise_speed_mps: 15, lower_seconds: 30, battery_pct: Number(d.batteryPct), battery_wh: Number(d.batteryWh ?? 300),
      range_km: Number(d.rangeKm), payload_kg: weightG / 1000,
    });
  } catch {
    await prisma.$executeRaw`UPDATE flights SET status='aborted', "abortReason"='take-off refused', "endedAt"=now() WHERE id=${flightId}`;
    await prisma.$executeRaw`UPDATE drones SET status='idle' WHERE id=${d.id}`;
    await droneFailed(r, { ...v, status: 'moving' }, 'PREFLIGHT_FAILED');
  }
}

/** The drone will not arrive: the rider carries on (and takes the box if the drone had it). */
async function droneFailed(r: SosRequest, v: SosVehicle, reason: string) {
  await setVehicle(prisma, v, 'aborted');
  await log(prisma, r.id, 'drone_turned_back', 'system', { reason });
  const rider = await prisma.sosVehicle.findFirst({ where: { requestId: r.id, kind: 'rider', status: { in: ['assigned', 'moving', 'arrived'] } } });
  if (rider && v.kitId === 'box') await prisma.sosVehicle.update({ where: { id: rider.id }, data: { kitId: 'box' } });
  if (!rider && SOS_MOVES[r.status].includes('cannot_deliver')) {
    await prisma.sosRequest.update({ where: { id: r.id }, data: { reason: 'NO_VEHICLE' } });
    await move(prisma, await find(r.id), 'cannot_deliver', 'system');
  }
  await notify(await find(r.id));
}

export async function droneAborted(flightId: string) {
  const v = await prisma.sosVehicle.findFirst({ where: { flightId, kind: 'drone', status: 'moving' } });
  if (v) await droneFailed(await find(v.requestId), v, 'RETURNING');
}

async function launchRider(v: SosVehicle, from: LatLng, now: Date, via?: LatLng) {
  const to = { lat: v.destLat, lng: v.destLng };
  const leg = (a: LatLng, b: LatLng) => bikeRoute(`sos:${v.requestId}:${a.lat},${a.lng}:${b.lat},${b.lng}`, a, b, metres(a, b));
  const legs = via ? [await leg(from, via), await leg(via, to)] : [await leg(from, to)];
  const route = { rideMin: legs.reduce((n, l) => n + l.rideMin, 0), points: legs.flatMap((l) => l.points) };
  await prisma.sosVehicle.update({ where: { id: v.id }, data: {
    status: 'moving', startedAt: now, arriveAt: new Date(now.getTime() + Math.max(1, route.rideMin) * 60_000),
    lat: from.lat, lng: from.lng, startLat: from.lat, startLng: from.lng, positionAt: now,
    route: route.points.map((p) => ({ lat: p.lat, lng: p.lng })),
  } });
}

const pickupSite = async (r: SosRequest): Promise<LatLng> => {
  const site = await prisma.orgSite.findUniqueOrThrow({ where: { id: r.fromSiteId! } });
  return { lat: site.lat, lng: site.lng };
};

export const packed = (id: string, staff: Staff, kitId: string | undefined, now = new Date()) => serial(id, async () => {
  let r = await forHub(id, staff);
  // 'arrived' too: the second kit still has to leave after the first one lands.
  if (!['received', 'owned', 'moving', 'arrived'].includes(r.status)) throw new AppError(409, 'ILLEGAL_STATE', 'Nothing to pack now', { status: r.status });
  const vehicles = await prisma.sosVehicle.findMany({ where: { requestId: id } });
  const hospital = r.kind === 'hospital';
  const carrier = hospital
    ? vehicles.find((v) => v.kitId === 'box' && v.status === 'assigned')
    : vehicles.find((v) => v.kitId === kitId);
  if (!carrier) {
    if (vehicles.some((v) => v.status === 'moving')) return; // sent twice (offline retry)
    throw new AppError(409, 'WRONG_KIT', 'That kit is not for this request', { kits: vehicles.filter((v) => v.status === 'assigned').map((v) => v.kitId) });
  }
  if (carrier.status !== 'assigned') return;
  if (!r.ownerId) { await acknowledge(id, staff, now); r = await find(id); }
  await log(prisma, id, 'packed', staff.id, { kit: carrier.kitId }, now);
  const [hub] = await prisma.$queryRaw<Point[]>`SELECT id, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM hubs WHERE id=${r.hubId}`;
  if (carrier.kind === 'drone') await launchDrone(r, carrier, now);
  else await launchRider(carrier, hub, now, hospital ? await pickupSite(r) : undefined);
  r = await find(id);
  if (r.status === 'owned' && await prisma.sosVehicle.count({ where: { requestId: id, status: 'moving' } })) {
    await move(prisma, r, 'moving', staff.id, {}, now);
  }
  await notify(await find(id));
});

export async function inHand(id: string, staff: Staff, now = new Date()) {
  let r = await forHub(id, staff);
  if (r.status === 'in_hand' || r.status === 'closed') return;
  r = { ...r, ...(await move(prisma, r, 'in_hand', staff.id, {}, now)) };
  // Release the rider; a drone in the air finishes or returns by its own rules.
  const left = await prisma.sosVehicle.findMany({ where: { requestId: id, status: { in: ['assigned', 'moving'] } } });
  for (const v of left) if (v.kind === 'rider' || v.status === 'assigned') await setVehicle(prisma, v, 'released');
  const used = (await prisma.sosVehicle.findMany({ where: { requestId: id, startedAt: { not: null } } }))
    .map((v) => v.kitId).filter((k): k is string => Boolean(k) && k !== 'box');
  if (used.length) await prisma.sosKit.updateMany({ where: { id: { in: used } }, data: { status: 'used' } });
  await notify(r);
}

export async function close(id: string, staff: Staff) {
  const r = await forHub(id, staff);
  if (r.status === 'closed') return;
  if (r.kind === 'hospital' && await prisma.sosHandover.count({ where: { requestId: id } }) < 2) {
    throw new AppError(409, 'HANDOVER_MISSING', 'Both handovers are needed before closing');
  }
  await move(prisma, r, 'closed', staff.id);
  await useArrivedKits(id);
  await notify({ ...r, status: 'closed' });
}

export const cannotDeliver = (id: string, staff: Staff, reason: string) => serial(id, async () => {
  const r = await forHub(id, staff);
  await move(prisma, r, 'cannot_deliver', staff.id, { reason });
  await releaseAll(id);
  await notify({ ...r, status: 'cannot_deliver' });
});

/** Staff may ring the person. The full number is shown only on request, and logged. */
export async function callNumber(id: string, staff: Staff) {
  const r = await forHub(id, staff);
  await log(prisma, id, 'phone_viewed', staff.id);
  const owner = r.ownerId ? await prisma.user.findUnique({ where: { id: r.ownerId }, select: { phone: true } }) : null;
  return { phone: r.phone, owner_phone: owner?.phone ?? null };
}

export async function linkRequests(id: string, otherId: string, staff: Staff) {
  await forHub(id, staff);
  await find(otherId);
  await log(prisma, id, 'linked', staff.id, { other: otherId });
  await log(prisma, otherId, 'linked', staff.id, { other: id });
}

/** Supervisor: add a rider, taking the reserve if needed. */
export const sendRider = (id: string, userId: string, now = new Date()) => serial(id, async () => {
  const r = await find(id);
  if (!OPEN.includes(r.status) || !r.hubId) throw new AppError(409, 'ILLEGAL_STATE', 'This request cannot take a rider');
  const hospital = r.kind === 'hospital';
  await prisma.$transaction(async (tx) => {
    const rider = await idleRider(tx, r.hubId!, false);
    if (!rider) throw new AppError(409, 'NO_RIDER', 'No rider is free at this hub');
    const have = await tx.sosVehicle.findMany({ where: { requestId: id, status: { in: ['assigned', 'moving', 'arrived'] } } });
    if (have.some((v) => v.kind === 'rider')) throw new AppError(409, 'RIDER_ALREADY', 'A rider is already on this request');
    let kitId: string | null = null;
    if (!hospital) {
      const kit = await tx.sosKit.findFirst({ where: { hubId: r.hubId!, itemId: r.itemId, status: 'ready' } });
      if (!kit) throw new AppError(409, 'NO_KIT', 'No checked kit is left');
      kitId = kit.id;
      await tx.sosKit.update({ where: { id: kit.id }, data: { status: 'assigned' } });
    } else if (!have.some((v) => v.kitId === 'box')) kitId = 'box';
    const site = hospital ? await tx.orgSite.findUniqueOrThrow({ where: { id: r.toSiteId! } }) : null;
    await tx.rider.update({ where: { id: rider.id }, data: { status: 'en_route' } });
    await tx.sosVehicle.create({ data: { id: newId('veh'), requestId: id, kind: 'rider', vehicleId: rider.id, name: rider.name.split(' ')[0],
      goesTo: site?.name ?? 'you', destLat: site?.lat ?? r.lat!, destLng: site?.lng ?? r.lng!, kitId } });
    await log(tx, id, 'rider_added', userId, { rider: rider.id }, now);
  });
  await notify(r, 'sos_alert');
});

// ---- simulator feedback ------------------------------------------------------------------
export interface DroneTick {
  flight_id: string; drone_id: string; lat: number; lng: number; alt_m: number;
  battery_pct: number; phase: string; event?: string; reason?: string;
}

async function arrive(v: SosVehicle, now: Date) {
  await prisma.sosVehicle.update({ where: { id: v.id }, data: { status: 'arrived', positionAt: now, stale: false } });
  if (v.kind === 'rider') await prisma.rider.update({ where: { id: v.vehicleId }, data: { status: 'idle', deliveriesToday: { increment: 1 } } });
  await log(prisma, v.requestId, `${v.kind}_arrived`, 'system', undefined, now);
  const r = await find(v.requestId);
  // A follower without the box does not count as arrival.
  if (r.status === 'moving' && v.kitId) await move(prisma, r, 'arrived', 'system', {}, now);
  await notify(await find(r.id));
}

const sosFlights = new Map<string, boolean>();
/** True when the telemetry belongs to an SOS flight (and is handled here). */
export async function sosTelemetry(msg: DroneTick, now = new Date()): Promise<boolean> {
  if (sosFlights.get(msg.flight_id) === false) return false;
  const v = await prisma.sosVehicle.findFirst({ where: { flightId: msg.flight_id, kind: 'drone' } });
  if (!v) {
    // Order flights are remembered so each tick does not query twice.
    if (await prisma.flight.findUnique({ where: { id: msg.flight_id } })) sosFlights.set(msg.flight_id, false);
    return false;
  }
  await prisma.$executeRawUnsafe(
    `UPDATE drones SET "lastLocation"=ST_GeogFromText($2), "lastAltM"=$3, "batteryPct"=$4, "lastSeenAt"=now(), "updatedAt"=now() WHERE id=$1`,
    msg.drone_id, `SRID=4326;POINT(${msg.lng} ${msg.lat})`, msg.alt_m, msg.battery_pct);
  if (v.status === 'moving') {
    await prisma.sosVehicle.update({ where: { id: v.id }, data: { lat: msg.lat, lng: msg.lng, positionAt: now, stale: false } });
    if (msg.phase === 'lowering') await arrive(v, now);
    else if (msg.phase === 'cruise_back' || msg.event === 'failsafe' && msg.reason !== 'LOST_LINK') {
      await droneFailed(await find(v.requestId), v, msg.reason ?? 'RETURNING');
    }
  }
  if (msg.phase === 'landed' || msg.phase === 'charging') {
    const done = await prisma.flight.updateMany({ where: { id: msg.flight_id, status: { not: 'completed' } },
      data: { status: 'completed', phase: msg.phase, endedAt: now } });
    if (done.count) await prisma.$executeRaw`UPDATE drones SET status='idle', "updatedAt"=now() WHERE id=${msg.drone_id}`;
  }
  await publish('fleet', { type: 'telemetry', ...msg });
  return true;
}

// ---- clock ------------------------------------------------------------------------------------
/** Riders move, due timers fire, quiet positions are flagged. Safe to call as often as you like. */
export async function sosTick(now = new Date()) {
  const cfg = await settings();
  const stranded = await prisma.sosRequest.findMany({
    where: { status: 'received', hubId: null, sentAt: { lt: new Date(now.getTime() - 20_000) } }, select: { id: true } });
  for (const r of stranded) await start(r.id, now);
  const moving = await prisma.sosVehicle.findMany({ where: { status: 'moving' } });
  for (const v of moving) {
    if (v.kind === 'rider') {
      const total = v.arriveAt!.getTime() - v.startedAt!.getTime();
      const f = Math.min(1, Math.max(0, (now.getTime() - v.startedAt!.getTime()) / total));
      if (f >= 1) { await arrive({ ...v, lat: v.destLat, lng: v.destLng }, now); continue; }
      const path = (v.route as unknown as LatLng[]) ?? [{ lat: v.startLat!, lng: v.startLng! }, { lat: v.destLat, lng: v.destLng }];
      const at = f * (path.length - 1);
      const i = Math.floor(at);
      const a = path[i], b = path[Math.min(i + 1, path.length - 1)];
      await prisma.sosVehicle.update({ where: { id: v.id }, data: {
        lat: a.lat + (b.lat - a.lat) * (at - i), lng: a.lng + (b.lng - a.lng) * (at - i), positionAt: now } });
    } else if (!v.stale && now.getTime() - v.positionAt!.getTime() > cfg.stale_s * 1000) {
      await prisma.sosVehicle.update({ where: { id: v.id }, data: { stale: true } });
      await log(prisma, v.requestId, 'position_stale', 'system', undefined, now);
      await notify(await find(v.requestId), 'sos_stale');
    }
  }

  const due = await prisma.sosTimer.findMany({ where: { doneAt: null, dueAt: { lte: now } }, orderBy: { dueAt: 'asc' } });
  for (const t of due) {
    const claim = await prisma.sosTimer.updateMany({ where: { id: t.id, doneAt: null }, data: { doneAt: now } });
    if (!claim.count) continue;
    const r = await find(t.requestId);
    if (!OPEN.includes(r.status)) continue;
    if (t.kind === 'alert' && !r.ownerId) {
      await alertHub(r, now);
      await prisma.sosTimer.create({ data: { id: newId('tmr'), requestId: r.id, kind: 'alert', dueAt: new Date(t.dueAt.getTime() + cfg.alert_every_s * 1000) } });
    } else if (t.kind === 'escalate' && !r.ownerId) {
      const next = r.lat != null ? (await hubsNear({ lat: r.lat, lng: r.lng! }, cfg.max_km * 3, now)).find((h) => h.id !== r.hubId) : undefined;
      await log(prisma, r.id, 'escalated', 'system', { next_hub: next?.id ?? null }, now);
      await publish('ops', { type: 'alert', level: 'critical', code: 'SOS_UNANSWERED', id: r.id });
      if (next) {
        await publish(`hub:${next.id}`, { type: 'sos_alert', id: r.id, status: r.status });
        pushHub(next.id, r.id);
      }
    } else if (t.kind === 'tell_user' && !r.ownerId) {
      await log(prisma, r.id, 'nobody_confirmed', 'system', undefined, now);
      await notify(r);
    } else if (t.kind === 'stall' && WAITING.includes(r.status)) {
      await log(prisma, r.id, 'supervisor_needed', 'system', undefined, now);
      await publish('ops', { type: 'alert', level: 'critical', code: 'SOS_STALLED', id: r.id });
    }
  }
}

export function startSosClock() {
  const run = async () => {
    try { await sosTick(); }
    catch (err) { logger.error({ err }, 'SOS tick failed'); }
    finally { setTimeout(run, 1000).unref(); }
  };
  void run();
}

/** Place and phone go after 30 days; the log (no identity) after a year. Starting values: check with a lawyer. */
export async function sosRetention(now = new Date()) {
  const old = new Date(now.getTime() - 30 * 86400_000);
  const rows = await prisma.sosRequest.findMany({ where: { sentAt: { lt: old }, phone: { not: null } }, select: { id: true } });
  const ids = rows.map((r) => r.id);
  await prisma.sosRequest.updateMany({ where: { id: { in: ids } }, data: {
    phone: null, lat: null, lng: null, placeLabel: null, landmark: null, firstName: null, userId: null,
    receiverName: null, reference: null, accuracyM: null } });
  for (const id of ids) await prisma.sosRequest.update({ where: { id }, data: { idemKey: `gone:${id}` } });
  await prisma.sosHandover.updateMany({ where: { requestId: { in: ids } }, data: { name: 'removed' } });
  await prisma.sosVehicle.updateMany({ where: { requestId: { in: ids } }, data: {
    destLat: 0, destLng: 0, lat: null, lng: null, startLat: null, startLng: null, route: [] } });
  await prisma.sosEvent.deleteMany({ where: { at: { lt: new Date(now.getTime() - 365 * 86400_000) } } });
}

// ---- views ------------------------------------------------------------------------------------
export type Audience = 'public' | 'hub' | 'ops';
const iso = (d: Date | null | undefined) => d?.toISOString() ?? null;

export async function view(r: SosRequest, audience: Audience, now = new Date()) {
  const [vehicles, hub] = await Promise.all([
    prisma.sosVehicle.findMany({ where: { requestId: r.id }, orderBy: { kind: 'asc' } }),
    r.hubId ? prisma.hub.findUnique({ where: { id: r.hubId }, select: { id: true, name: true } }) : null,
  ]);
  const it = item(r.itemId)!;
  const droneThere = vehicles.find((v) => v.kind === 'drone' && v.status === 'arrived');
  const base = {
    id: r.id, kind: r.kind, status: r.status, reason: r.reason, demo: r.demo,
    item: { id: it.id, name: it.name }, qty: r.qty,
    emergency_number: config.EMERGENCY_NUMBER, hub_phone: config.SOS_HUB_PHONE || null,
    sent_at: iso(r.sentAt),
    owner: r.ownedAt ? { name: r.ownerName, hub: hub?.name ?? null, confirmed_at: iso(r.ownedAt) } : null,
    nobody_confirmed: !r.ownedAt && WAITING.includes(r.status) && now.getTime() - r.sentAt.getTime() >= 60_000,
    place: { lat: r.lat, lng: r.lng, accuracy_m: r.accuracyM, label: r.placeLabel, landmark: r.landmark },
    vehicles: vehicles.filter((v) => v.status !== 'released').map((v) => ({
      kind: v.kind, name: v.name, status: v.status, goes_to: v.goesTo, stale: v.stale,
      position: v.lat != null ? { lat: v.lat, lng: v.lng } : null,
      destination: { lat: v.destLat, lng: v.destLng },
      updated_at: iso(v.positionAt),
    })),
    collect: droneThere && !vehicles.some((v) => v.kind === 'rider' && v.status === 'arrived') ? { where: droneThere.goesTo } : null,
    ...(r.kind === 'hospital' ? await hospitalFields(r, vehicles) : {}),
  };
  if (audience === 'public') return base;

  const events = await prisma.sosEvent.findMany({ where: { requestId: r.id }, orderBy: { id: 'asc' } });
  return {
    ...base,
    ...(audience === 'ops' ? { drone: await droneNow(vehicles) } : {}),
    hub_id: r.hubId, hub_name: hub?.name ?? null,
    call_choice: r.callChoice, ring_back: r.ringBack, flagged: r.flagged, first_name: r.firstName,
    phone_masked: r.phone ? maskPhone(r.phone) : null, owner_id: r.ownerId, offered_to_id: r.offeredToId,
    progress_at: iso(r.progressAt),
    kits: vehicles.filter((v) => v.kitId).map((v) => ({ kit_id: v.kitId, vehicle: v.kind, name: v.name, status: v.status })),
    events: events.map((e) => ({ at: iso(e.at), what: e.what, actor: e.actor, detail: e.detail })),
  };
}

// The supervisor's three actions need the drone's id and charge.
async function droneNow(vehicles: SosVehicle[]) {
  const v = vehicles.find((x) => x.kind === 'drone' && x.status === 'moving');
  if (!v) return null;
  const d = await prisma.drone.findUnique({ where: { id: v.vehicleId }, select: { batteryPct: true } });
  return { id: v.vehicleId, name: v.name, battery_pct: d?.batteryPct ?? null };
}

// Hospitals see a time, always marked "estimate". The public never does.
async function hospitalFields(r: SosRequest, vehicles: SosVehicle[]) {
  const [sites, handovers] = await Promise.all([
    prisma.orgSite.findMany({ where: { id: { in: [r.fromSiteId!, r.toSiteId!] } } }),
    prisma.sosHandover.findMany({ where: { requestId: r.id } }),
  ]);
  const from = sites.find((s) => s.id === r.fromSiteId)!;
  const to = sites.find((s) => s.id === r.toSiteId)!;
  const drone = vehicles.find((v) => v.kind === 'drone' && ['assigned', 'moving', 'arrived'].includes(v.status));
  const rider = vehicles.find((v) => v.kind === 'rider' && v.status !== 'released');
  let estimate = null;
  if (drone || rider) {
    const m = metres(from, to);
    const startAt = (drone ?? rider)!.startedAt ?? new Date(r.sentAt.getTime() + 120_000);
    const travelS = drone ? m / 15 + 49 : (m * 1.4) / 1000 / 20 * 3600;
    const eta = drone ? new Date(startAt.getTime() + travelS * 1000) : rider!.arriveAt ?? new Date(startAt.getTime() + travelS * 1000);
    const hm = (d: Date) => d.toLocaleTimeString('en-GB', { timeZone: from.lng < 0 ? 'America/Halifax' : 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    estimate = { from: hm(eta), to: hm(new Date(eta.getTime() + 300_000)), label: 'estimate' };
  }
  return {
    from_site: { id: from.id, name: from.name }, to_site: { id: to.id, name: to.name },
    cold_box: r.coldBox, receiver_name: r.receiverName, reference: r.reference, estimate,
    handovers: handovers.map((h) => ({ end: h.end, name: h.name, temperature_c: h.temperatureC, at: iso(h.at) })),
  };
}

export async function getRequest(id: string) {
  return find(id);
}

export async function hubRequests(staff: Staff) {
  // "Can't bring" stays for an hour: the person may still need a call back.
  const where: Prisma.SosRequestWhereInput = { OR: [
    { status: { in: OPEN } }, { status: 'cannot_deliver', sentAt: { gt: new Date(Date.now() - 3600_000) } }] };
  if (staff.role === 'hub_staff') {
    const escalated = staff.hubId ? await prisma.sosEvent.findMany({
      where: { what: 'escalated', detail: { path: ['next_hub'], equals: staff.hubId } }, select: { requestId: true } }) : [];
    where.AND = { OR: [{ hubId: staff.hubId }, { id: { in: escalated.map((e) => e.requestId) } }] };
  }
  const rows = await prisma.sosRequest.findMany({ where, orderBy: { sentAt: 'asc' } });
  const used = await prisma.sosKit.findMany({ where: { status: 'used', hubId: staff.hubId ?? undefined }, select: { id: true }, orderBy: { id: 'asc' } });
  return { items: await Promise.all(rows.map((r) => view(r, 'hub'))), used_kits: used.map((k) => k.id) };
}

export async function opsRequests(status: 'open' | 'all') {
  const open = { status: { in: [...OPEN, 'cannot_deliver'] }, sentAt: { gt: new Date(Date.now() - 86400_000) } };
  const rows = await prisma.sosRequest.findMany({ where: open, orderBy: { progressAt: 'asc' }, take: 100 }); // longest without progress first
  // History is added after, newest first, so it can never push a live request off the list.
  if (status === 'all') rows.push(...await prisma.sosRequest.findMany({
    where: { id: { notIn: rows.map((r) => r.id) } }, orderBy: { progressAt: 'desc' }, take: 100 }));
  return { items: await Promise.all(rows.map((r) => view(r, 'ops'))) };
}

export async function reserve() {
  const hubs = await prisma.hub.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  return { hubs: await Promise.all(hubs.map(async (h) => {
    const [drones, riders, kits, duty] = await Promise.all([
      prisma.drone.count({ where: { hubId: h.id, status: 'idle', health: 'ok', batteryPct: { gte: 70 } } }),
      prisma.rider.count({ where: { hubId: h.id, status: 'idle', vehicle: { not: 'walker' } } }),
      prisma.sosKit.groupBy({ by: ['itemId'], where: { hubId: h.id, status: 'ready' }, _count: true }),
      redis.get(`sos:duty:${h.id}`),
    ]);
    const counts = SOS_ITEMS.filter((i) => i.public).map((i) => ({ item_id: i.id, ready: kits.find((k) => k.itemId === i.id)?._count ?? 0 }));
    return { hub_id: h.id, name: h.name, drone_ready: drones > 0, rider_ready: riders > 0, on_duty: Boolean(duty), kits: counts,
      status: drones > 0 && riders > 0 && counts.every((k) => k.ready >= 2) ? 'ready' : 'reduced' };
  })) };
}

// ---- hospitals (S9-BE-04) -------------------------------------------------------------------------
async function membership(userId: string) {
  const member = await prisma.orgMember.findFirst({ where: { userId } });
  if (!member) return null;
  const org = await prisma.organisation.findUniqueOrThrow({ where: { id: member.orgId } });
  return { member, org };
}

export async function orgMe(userId: string) {
  const m = await membership(userId);
  if (!m) return { organisation: null, sites: [], items: [], last_sites: null };
  const [sites, last] = await Promise.all([
    // Their own sites, then the sites of other verified hospitals they can send to.
    prisma.organisation.findMany({ where: { status: 'verified' }, select: { id: true } }).then((orgs) =>
      prisma.orgSite.findMany({ where: { orgId: { in: [...orgs.map((o) => o.id), m.org.id] } }, orderBy: { name: 'asc' } })),
    prisma.sosRequest.findFirst({ where: { orgId: m.org.id, userId }, orderBy: { sentAt: 'desc' } }),
  ]);
  return {
    organisation: { id: m.org.id, name: m.org.name, status: m.org.status, role: m.member.role },
    sites: sites.map((s) => ({ id: s.id, name: s.name, own: s.orgId === m.org.id })),
    items: SOS_ITEMS.filter((i) => !i.public).map((i) => ({ id: i.id, name: i.name, cold_box: i.coldBox })),
    last_sites: last ? { from_site_id: last.fromSiteId, to_site_id: last.toSiteId, receiver_name: last.receiverName } : null,
  };
}

export interface OrgCreateInput {
  from_site_id: string; to_site_id: string; item_id: string; qty: number; cold_box: boolean; receiver_name: string; reference: string;
}

async function verifiedMember(userId: string) {
  const m = await membership(userId);
  if (!m || m.org.status !== 'verified') throw new AppError(403, 'ORG_NOT_VERIFIED', 'Your organisation is not verified');
  return m;
}

export async function createOrgRequest(userId: string, input: OrgCreateInput, idemKey: string, now = new Date()) {
  const it = item(input.item_id);
  if (!it) throw new AppError(422, 'UNKNOWN_ITEM', 'Unknown item');
  const m = await verifiedMember(userId);
  if (!config.SOS_REQUESTS_ENABLED) throw new AppError(403, 'SOS_OFF', 'SOS requests are off');
  // Their own reference only: it must hold a number, so a patient's name cannot pass as one.
  if (!/\d/.test(input.reference) || /patient/i.test(input.reference + input.receiver_name)) {
    throw new AppError(422, 'NO_PATIENT_NAMES', 'Use your reference, not a patient name');
  }
  // It leaves from one of their own sites and goes to a site of a verified hospital.
  const [from, to] = await Promise.all([input.from_site_id, input.to_site_id].map((sid) => prisma.orgSite.findUnique({ where: { id: sid } })));
  const toOrg = to && await prisma.organisation.findUnique({ where: { id: to.orgId } });
  if (!from || !to || from.id === to.id || from.orgId !== m.org.id || (to.orgId !== m.org.id && toOrg?.status !== 'verified')) {
    throw new AppError(422, 'BAD_SITES', 'Send from one of your sites to a verified site');
  }
  const key = `${userId}:${idemKey}`;
  return serial(key, async () => {
  const same = await prisma.sosRequest.findUnique({ where: { idemKey: key } });
  if (same) return { request: same, created: false };
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const id = await nextId(prisma);
  await prisma.sosRequest.create({ data: {
    id, kind: 'hospital', itemId: it.id, qty: input.qty, coldBox: input.cold_box || it.coldBox, orgId: m.org.id,
    fromSiteId: input.from_site_id, toSiteId: input.to_site_id, receiverName: input.receiver_name, reference: input.reference,
    userId, phone: user.phone, firstName: user.name?.split(' ')[0], idemKey: key, demo: isDemo(), sentAt: now, progressAt: now,
  } });
  await log(prisma, id, 'received', userId, undefined, now);
  return { request: await start(id, now), created: true };
  });
}

/** A member sees only requests their organisation sends or receives. */
export async function orgRequest(userId: string, id: string) {
  const m = await verifiedMember(userId);
  const r = await find(id);
  const receiving = r.toSiteId ? await prisma.orgSite.count({ where: { id: r.toSiteId, orgId: m.org.id } }) : 0;
  if (r.orgId !== m.org.id && !receiving) throw new AppError(404, 'SOS_NOT_FOUND', 'Request not found');
  return r;
}

export async function handover(userId: string, id: string, input: { end: 'from' | 'to'; name: string; temperature_c?: number }, staff?: Staff) {
  const r = staff ? await forHub(id, staff) : await orgRequest(userId, id);
  if (r.kind !== 'hospital' || ['cancelled', 'cannot_deliver', 'closed'].includes(r.status)) throw new AppError(409, 'ILLEGAL_STATE', 'No handover for this request');
  if (!staff) {
    const site = await prisma.orgSite.findUniqueOrThrow({ where: { id: (input.end === 'from' ? r.fromSiteId : r.toSiteId)! } });
    const m = await verifiedMember(userId);
    if (site.orgId !== m.org.id) throw new AppError(403, 'WRONG_END', 'The other hospital records that handover');
  }
  if (r.coldBox && input.temperature_c === undefined) throw new AppError(422, 'TEMPERATURE_REQUIRED', 'Enter the cold box temperature');
  await prisma.sosHandover.upsert({
    where: { requestId_end: { requestId: id, end: input.end } }, update: {},
    create: { requestId: id, end: input.end, name: input.name, temperatureC: input.temperature_c, byUserId: userId, at: new Date() },
  });
  await log(prisma, id, `handover_${input.end}`, userId);
  await notify(r);
}

const CHECKS = ['registration', 'callback', 'agreement', 'clinician'] as const;
export async function setOrgStatus(orgId: string, userId: string, status: 'verified' | 'suspended', checklist?: Partial<Record<(typeof CHECKS)[number], boolean>>) {
  const org = await prisma.organisation.findUnique({ where: { id: orgId } });
  if (!org) throw new AppError(404, 'ORG_NOT_FOUND', 'Organisation not found');
  if (status === 'verified' && !CHECKS.every((c) => checklist?.[c])) {
    throw new AppError(422, 'CHECKLIST_INCOMPLETE', 'Every check must be done first', { required: [...CHECKS] });
  }
  await prisma.organisation.update({ where: { id: orgId }, data: {
    status, checklist: checklist as Prisma.InputJsonValue | undefined, verifiedBy: userId, verifiedAt: new Date() } });
  await prisma.auditLog.create({ data: { actorUserId: userId, action: `org_${status}`, entity: 'organisation', entityId: orgId } });
}

export async function listOrgs() {
  const orgs = await prisma.organisation.findMany({ orderBy: { name: 'asc' } });
  return { items: await Promise.all(orgs.map(async (o) => ({
    id: o.id, name: o.name, status: o.status,
    members: await prisma.orgMember.count({ where: { orgId: o.id } }),
    sites: (await prisma.orgSite.findMany({ where: { orgId: o.id } })).map((s) => s.name),
  }))) };
}

export async function removeMember(orgId: string, memberId: string, adminId: string) {
  const gone = await prisma.orgMember.deleteMany({ where: { orgId, userId: memberId } });
  if (!gone.count) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member not found');
  await prisma.refreshToken.updateMany({ where: { userId: memberId, revokedAt: null }, data: { revokedAt: new Date() } });
  await prisma.auditLog.create({ data: { actorUserId: adminId, action: 'org_member_removed', entity: 'organisation', entityId: orgId } });
}
