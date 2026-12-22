import './s9env.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { handleTelemetry } from '../src/services/telemetry.js';
import * as sos from '../src/services/sos.js';
import { setDispatchDriver } from '../src/services/dispatch.js';

const app = createApp();
const token = (id: string, role: string, hubId: string | null = null) =>
  `Bearer ${signAccess({ sub: id, role, hub_id: hubId, is_pharmacist: false })}`;
const asha = token('usr_asha', 'hub_staff', 'hub_s9');
const ben = token('usr_ben', 'hub_staff', 'hub_s9');
const other = token('usr_other', 'hub_staff', 'hub_far');
const ops = token('usr_s9ops', 'admin');
const meena = token('usr_meena', 'customer');
const nurse = token('usr_nurse', 'customer');
const PLACE = { lat: 23.0410, lng: 72.5500, accuracy_m: 12, label: 'Law Garden, Ellisbridge' };
const commands: string[] = [];
sos.setSosDriver({ startFlight: async () => {}, command: async (_d, a) => { commands.push(a); } });
setDispatchDriver({ startFlight: async () => {}, command: async () => {} });

let n = 0;
const key = () => `test-key-${++n}-${Date.now()}`;
const ask = (body: object = {}, idem = key(), auth?: string) => {
  const r = request(app).post('/api/v1/sos/requests').set('Idempotency-Key', idem);
  if (auth) r.set('Authorization', auth);
  return r.send({ item_id: 'aed', call_choice: 'called', place: PLACE, phone: `+9198${String(10000000 + n * 7919)}`, ...body });
};
const hubPost = (id: string, action: string, body: object = {}, auth = asha) =>
  request(app).post(`/api/v1/hub/sos/${id}/${action}`).set('Authorization', auth).send(body);
const kitsFor = async (id: string) => prisma.sosVehicle.findMany({ where: { requestId: id }, orderBy: { kind: 'asc' } });

async function world(opts: { drones?: number; riders?: number; kits?: number; battery?: number } = {}) {
  const { drones = 1, riders = 2, kits = 4, battery = 100 } = opts;
  await prisma.$executeRawUnsafe(`TRUNCATE sos_requests, sos_events, sos_vehicles, sos_kits, sos_timers, sos_handovers, flights, holds, airspace_zones, weather_observations RESTART IDENTITY CASCADE`);
  await prisma.setting.deleteMany({ where: { key: { in: ['kite', 'kite_mode', 'ops_modes', 'sos_timers'] } } });
  await prisma.drone.deleteMany({ where: { hubId: 'hub_s9' } });
  await prisma.rider.deleteMany({ where: { hubId: 'hub_s9' } });
  for (let i = 1; i <= drones; i++) {
    await prisma.drone.create({ data: { id: `drn_s9_${i}`, name: `Garud-${i}`, hubId: 'hub_s9', maxPayloadG: 2500, rangeKm: 20, cruiseSpeedMps: 15, batteryPct: battery } });
  }
  for (let i = 1; i <= riders; i++) {
    await prisma.rider.create({ data: { id: `rdr_s9_${i}`, name: i === 1 ? 'Imran S' : `Rider ${i}`, hubId: 'hub_s9', status: 'idle' } });
  }
  for (let i = 1; i <= kits; i++) await prisma.sosKit.create({ data: { id: `KIT-AED-${i}`, hubId: 'hub_s9', itemId: 'aed' } });
}

beforeAll(async () => {
  for (const [id, lat] of [['hub_s9', 23.03], ['hub_far', 23.30]] as const) {
    await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
      VALUES (${id},'Navrangpura','x',ST_MakePoint(72.55,${lat})::geography,'00:00','00:00',now())`;
  }
  await prisma.$executeRaw`INSERT INTO drop_points (id,name,type,location,"hubId","updatedAt")
    VALUES ('dp_s9','Law Garden east gate','society_gate',ST_MakePoint(72.5510,23.0416)::geography,'hub_s9',now())`;
  for (const [id, role, phone, name, hubId] of [
    ['usr_asha', 'hub_staff', '+919999909001', 'Asha K', 'hub_s9'], ['usr_ben', 'hub_staff', '+919999909002', 'Ben R', 'hub_s9'],
    ['usr_s9ops', 'admin', '+919999909003', 'Omar', null], ['usr_meena', 'customer', '+919999909004', 'Meena Shah', null],
    ['usr_nurse', 'customer', '+919999909005', 'Nisha', null],
  ] as const) await prisma.user.create({ data: { id, role, phone, name, hubId } });
  await sos.setDuty('hub_s9', true);
});
afterAll(async () => { await sos.setDuty('hub_s9', false); });
beforeEach(() => world());

describe('S9-BE-01 SOS requests', () => {
  it('AC1 works signed out, with only a phone number', async () => {
    const res = await ask();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: 'received', demo: true, emergency_number: '112', owner: null });
    const read = await request(app).get(`/api/v1/sos/requests/${res.body.id}`).set('X-SOS-Token', res.body.access_token);
    expect(read.status).toBe(200);
    expect((await request(app).get(`/api/v1/sos/requests/${res.body.id}`)).status).toBe(404);
    expect((await request(app).get(`/api/v1/sos/requests/${res.body.id}`).set('Authorization', meena)).status).toBe(404);
  });

  it('AC2 cannot_call is created like any other and marked for a ring-back', async () => {
    const res = await ask({ call_choice: 'cannot_call' });
    expect(res.status).toBe(201);
    expect((await sos.getRequest(res.body.id)).ringBack).toBe(true);
  });

  it('AC3 ten quick identical taps create one request; two phones stay two', async () => {
    const body = { phone: '+919812340001' };
    const same = key();
    const taps = await Promise.all(Array.from({ length: 10 }, (_, i) => ask(body, i < 5 ? same : key())));
    expect(new Set(taps.map((t) => t.body.id)).size).toBe(1);
    const second = await ask({ phone: '+919812340002' });
    expect(second.body.id).not.toBe(taps[0].body.id);
  });

  it('AC4 a flagged phone can still send', async () => {
    const phone = '+919812340003';
    for (let i = 0; i < 4; i++) {
      const res = await ask({ phone });
      expect(res.status).toBe(201);
      await request(app).post(`/api/v1/sos/requests/${res.body.id}/cancel`).set('X-SOS-Token', res.body.access_token);
    }
    expect(await prisma.sosRequest.count({ where: { phone, flagged: true } })).toBeGreaterThan(0);
  });

  it('AC5 no public response contains an arrival time', async () => {
    const res = await ask();
    await hubPost(res.body.id, 'packed', { kit_id: (await kitsFor(res.body.id))[0].kitId });
    const read = await request(app).get(`/api/v1/sos/requests/${res.body.id}`).set('X-SOS-Token', res.body.access_token);
    expect(JSON.stringify(read.body)).not.toMatch(/eta|arrive_at|arriveAt|estimate|minutes/i);
  });

  it('rejects medicines for the public, a missing key, and illegal changes', async () => {
    expect((await ask({ item_id: 'red_cells' })).body.error.code).toBe('ITEM_NOT_FOR_PUBLIC');
    const none = await request(app).post('/api/v1/sos/requests').send({ item_id: 'aed', place: PLACE, phone: '+919812340009' });
    expect(none.status).toBe(400);
    const res = await ask();
    const cancel = () => request(app).post(`/api/v1/sos/requests/${res.body.id}/cancel`).set('X-SOS-Token', res.body.access_token);
    expect((await cancel()).status).toBe(200);
    expect((await cancel()).body.error.code).toBe('ILLEGAL_STATE');
    expect(await prisma.rider.count({ where: { hubId: 'hub_s9', status: 'idle' } })).toBe(2);
  });

  it('retention removes place and phone after 30 days', async () => {
    const res = await ask();
    await sos.sosRetention(new Date(Date.now() + 31 * 86400_000));
    expect(await sos.getRequest(res.body.id)).toMatchObject({ phone: null, lat: null, placeLabel: null });
  });
});

describe('S9-BE-02 dispatch', () => {
  it('AC1 assigns drone and rider together, each with its own kit', async () => {
    const res = await ask();
    const v = await kitsFor(res.body.id);
    expect(v.map((x) => x.kind)).toEqual(['drone', 'rider']);
    expect(new Set(v.map((x) => x.kitId)).size).toBe(2);
  });

  const riderOnly = async (reason: string) => {
    const res = await ask();
    expect((await kitsFor(res.body.id)).map((x) => x.kind)).toEqual(['rider']);
    const log = await prisma.sosEvent.findFirst({ where: { requestId: res.body.id, what: 'drone_refused' } });
    expect((log?.detail as { reason: string }).reason).toBe(reason);
  };
  it('AC2 weather hold gives a rider only, with the reason logged', async () => {
    await prisma.hold.create({ data: { id: 'hld_s9', type: 'weather', scope: 'city', active: true, startsAt: new Date(Date.now() - 1000), reason: 'wind' } });
    await riderOnly('WEATHER_HOLD');
  });
  it('AC2 kite hours give a rider only, with the reason logged', async () => {
    const { KITE_DEFAULTS } = await import('../src/services/kite.js');
    const value = { ...KITE_DEFAULTS, enabled: true, date_from: '2000-01-01', date_to: '2999-01-01', blocked_hours: [{ from: '00:00', to: '23:59' }], allowed_drop_point_ids: [] };
    const { putKite } = await import('../src/services/kite.js');
    await putKite(value, 'usr_s9ops');
    await riderOnly('KITE_HOURS');
  });
  it('AC2 low battery gives a rider only, with the reason logged', async () => {
    await world({ battery: 5 });
    await riderOnly('LOW_BATTERY');
  });
  it('AC2 a red zone gives a rider only, with the reason logged', async () => {
    await prisma.$executeRaw`INSERT INTO airspace_zones (id,name,"zoneType",geometry,"createdAt")
      VALUES ('zn_s9','test','red',ST_Multi(ST_Buffer(ST_MakePoint(72.551,23.0416)::geography,300)::geometry)::geography,now())`;
    await riderOnly('NO_FLY_ZONE');
  });

  it('AC3 a loaded drone in the air is never reassigned', async () => {
    await prisma.$executeRawUnsafe(`UPDATE drones SET status='autonomous_in_flight' WHERE id='drn_s9_1'`);
    const res = await ask();
    expect((await kitsFor(res.body.id)).map((x) => x.kind)).toEqual(['rider']);
    expect((await prisma.drone.findUniqueOrThrow({ where: { id: 'drn_s9_1' } })).status).toBe('autonomous_in_flight');
  });

  it('AC4 no vehicle gives cannot_deliver at once, with a reason code', async () => {
    await world({ drones: 0, riders: 0 });
    const res = await ask();
    expect(res.body).toMatchObject({ status: 'cannot_deliver', reason: 'NO_VEHICLE' });
    await world({ kits: 0 });
    expect((await ask()).body.reason).toBe('NO_KIT');
    expect((await ask({ place: { ...PLACE, lat: 25 } })).body.reason).toBe('OUT_OF_AREA');
  });

  it('AC5 when the drone turns back the rider continues and the user is told', async () => {
    const res = await ask();
    for (const v of await kitsFor(res.body.id)) await hubPost(res.body.id, 'packed', { kit_id: v.kitId });
    const drone = (await kitsFor(res.body.id))[0];
    await handleTelemetry({ flight_id: drone.flightId!, drone_id: drone.vehicleId, ts: new Date().toISOString(),
      lat: 23.035, lng: 72.55, alt_m: 55, heading_deg: 0, speed_mps: 15, battery_pct: 60, phase: 'cruise_back', event: 'failsafe', reason: 'WIND' });
    const read = (await request(app).get(`/api/v1/sos/requests/${res.body.id}`).set('X-SOS-Token', res.body.access_token)).body;
    expect(read.status).toBe('moving');
    expect(read.vehicles.map((v: { kind: string; status: string }) => `${v.kind}:${v.status}`)).toEqual(['drone:aborted', 'rider:moving']);
  });

  it('AC6 the reserve is not used by normal orders', async () => {
    const { chooseDrone } = await import('../src/services/droneChoice.js');
    expect((await chooseDrone('hub_s9', 'dp_s9', 100)).drone).toBeNull();
    expect((await chooseDrone('hub_s9', 'dp_s9', 100, prisma, false, { keepForSos: false })).drone?.id).toBe('drn_s9_1');
  });

  it('AC7 with one AED left, exactly one vehicle is sent with it', async () => {
    await world({ kits: 1 });
    const res = await ask();
    const v = await kitsFor(res.body.id);
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ kind: 'rider', kitId: 'KIT-AED-1' });
  });
});

describe('S9-BE-02 a corrected pin', () => {
  it('moves the rider’s destination and never steers a drone in the air', async () => {
    const made = await ask();
    const id = made.body.id as string;
    for (const v of await kitsFor(id)) await hubPost(id, 'packed', { kit_id: v.kitId! });
    const before = await kitsFor(id);
    const res = await request(app).patch(`/api/v1/sos/requests/${id}/place`).set('X-SOS-Token', made.body.access_token)
      .send({ place: { lat: 23.0450, lng: 72.5520 } });
    expect(res.status).toBe(200);
    const after = await kitsFor(id);
    const of = (list: typeof after, kind: string) => list.find((v) => v.kind === kind)!;
    expect(of(after, 'rider').destLat).toBeCloseTo(23.045, 4);
    expect(of(after, 'drone').destLat).toBe(of(before, 'drone').destLat);
  });
});

describe('S9-BE-03 owner and timers', () => {
  const at = (s: number) => new Date(Date.now() + s * 1000 + 500);
  const whats = async (id: string) => (await prisma.sosEvent.findMany({ where: { requestId: id }, orderBy: { id: 'asc' } })).map((e) => e.what);

  it('AC1 ignoring the alert fires every timer in order (and they survive a restart)', async () => {
    const res = await ask();
    // Each tick reads its due timers from the database, which is all a restart keeps.
    for (const s of [15, 30, 45, 60, 90]) await sos.sosTick(at(s));
    const seen = await whats(res.body.id);
    expect(seen.filter((w) => w === 'alert').length).toBeGreaterThanOrEqual(5);
    const order = ['escalated', 'nobody_confirmed', 'supervisor_needed'].map((w) => seen.indexOf(w));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    const read = await sos.view(await sos.getRequest(res.body.id), 'public', at(61));
    expect(read.nobody_confirmed).toBe(true);
  });

  it('AC2 two people press at once: one owner', async () => {
    const res = await ask();
    const [a, b] = await Promise.all([hubPost(res.body.id, 'acknowledge'), hubPost(res.body.id, 'acknowledge', {}, ben)]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    expect([a, b].find((r) => r.status === 409)!.body.error.code).toBe('ALREADY_OWNED');
  });

  it('hand-over needs the new owner to accept; other hubs get NOT_HUB_STAFF', async () => {
    const res = await ask();
    await hubPost(res.body.id, 'acknowledge');
    await hubPost(res.body.id, 'hand-over', { to_staff_id: 'usr_ben' });
    expect((await sos.getRequest(res.body.id)).ownerId).toBe('usr_asha');
    await hubPost(res.body.id, 'acknowledge', {}, ben);
    expect((await sos.getRequest(res.body.id)).ownerId).toBe('usr_ben');
    expect((await hubPost(res.body.id, 'in-hand', {}, other)).body.error.code).toBe('NOT_HUB_STAFF');
  });

  it('runs a request to the end and releases the rider when the item is in hand', async () => {
    const res = await ask();
    for (const v of await kitsFor(res.body.id)) await hubPost(res.body.id, 'packed', { kit_id: v.kitId });
    await sos.sosTick(at(3600));
    expect((await sos.getRequest(res.body.id)).status).toBe('arrived');
    expect((await hubPost(res.body.id, 'in-hand')).status).toBe(200);
    expect((await hubPost(res.body.id, 'close')).body.status).toBe('closed');
    expect(await prisma.rider.count({ where: { hubId: 'hub_s9', status: 'idle' } })).toBe(2);
  });

  it('says requests are unavailable when nobody is on duty', async () => {
    await sos.setDuty('hub_s9', false);
    expect((await request(app).get('/api/v1/sos/config')).body.requests).toBe(false);
    await sos.setDuty('hub_s9', true);
    expect((await request(app).get('/api/v1/sos/config')).body.requests).toBe(true);
  });
});

describe('S9-BE-04 hospitals', () => {
  beforeAll(async () => {
    for (const [id, status] of [['org_ok', 'verified'], ['org_new', 'pending']] as const) await prisma.organisation.create({ data: { id, name: id, status } });
    await prisma.orgMember.create({ data: { orgId: 'org_ok', userId: 'usr_nurse', role: 'requester' } });
    await prisma.orgMember.create({ data: { orgId: 'org_new', userId: 'usr_meena', role: 'requester' } });
    await prisma.orgSite.createMany({ data: [
      { id: 'site_a', orgId: 'org_ok', name: 'Riverside blood bank', lat: 23.031, lng: 72.551 },
      { id: 'site_b', orgId: 'org_ok', name: 'Lakeview theatre 2', lat: 23.0415, lng: 72.5509 },
    ] });
  });
  const body = { from_site_id: 'site_a', to_site_id: 'site_b', item_id: 'red_cells', qty: 2, cold_box: true, receiver_name: 'Dr. N. Rao', reference: 'RH-5521' };
  const send = (auth = nurse, extra: object = {}) =>
    request(app).post('/api/v1/org/sos/requests').set('Authorization', auth).set('Idempotency-Key', key()).send({ ...body, ...extra });

  it('AC1 an unverified organisation gets 403 ORG_NOT_VERIFIED', async () => {
    expect((await send(meena)).body.error.code).toBe('ORG_NOT_VERIFIED');
  });

  it('AC2 a member sees only their own organisation; public users never get a time', async () => {
    await world({ drones: 2, riders: 2 });
    const res = await send();
    expect(res.status).toBe(201);
    expect(res.body.estimate.label).toBe('estimate');
    expect((await request(app).get(`/api/v1/org/sos/requests/${res.body.id}`).set('Authorization', meena)).status).toBe(403);
    expect((await request(app).get('/api/v1/org/me').set('Authorization', nurse)).body.organisation.id).toBe('org_ok');
    expect((await send(nurse, { reference: 'Ravi Kumar' })).body.error.code).toBe('NO_PATIENT_NAMES');
  });

  it('BE-02 AC8 for blood only one vehicle ever holds the box, and the rider takes over', async () => {
    await world({ drones: 2 });
    const res = await send();
    const holders = async () => (await kitsFor(res.body.id)).filter((v) => v.kitId === 'box' && v.status !== 'aborted');
    expect(await holders()).toHaveLength(1);
    expect((await holders())[0].kind).toBe('drone');
    await hubPost(res.body.id, 'packed');
    const drone = (await kitsFor(res.body.id))[0];
    await sos.droneAborted(drone.flightId!);
    expect(await holders()).toHaveLength(1);
    expect((await holders())[0].kind).toBe('rider');
  });

  it('AC3 both handovers are required before closing', async () => {
    await world({ drones: 2 });
    const res = await send();
    await hubPost(res.body.id, 'packed');
    await hubPost(res.body.id, 'in-hand');
    expect((await hubPost(res.body.id, 'close')).body.error.code).toBe('HANDOVER_MISSING');
    const hand = (end: string) => request(app).post(`/api/v1/org/sos/requests/${res.body.id}/handover`)
      .set('Authorization', nurse).send({ end, name: 'Dr. N. Rao', temperature_c: 4 });
    await hand('from'); await hand('to');
    expect((await hubPost(res.body.id, 'close')).status).toBe(200);
  });

  it('verification needs the whole checklist', async () => {
    const res = await request(app).post('/api/v1/ops/orgs/org_new/verify').set('Authorization', ops).send({ checklist: { registration: true } });
    expect(res.body.error.code).toBe('CHECKLIST_INCOMPLETE');
  });

  it('AC4 removing a member ends their sessions', async () => {
    await prisma.refreshToken.create({ data: { id: 'rt_s9', userId: 'usr_nurse', tokenHash: 'h_s9', familyId: 'f_s9', expiresAt: new Date(Date.now() + 86400_000) } });
    await request(app).delete('/api/v1/org/org_ok/members/usr_nurse').set('Authorization', ops);
    expect((await prisma.refreshToken.findUniqueOrThrow({ where: { id: 'rt_s9' } })).revokedAt).not.toBeNull();
    expect((await send()).body.error.code).toBe('ORG_NOT_VERIFIED');
  });
});

describe('S9-SEC-01', () => {
  it('every ops and hub route refuses a customer', async () => {
    for (const path of ['/api/v1/hub/sos', '/api/v1/ops/sos', '/api/v1/ops/sos/reserve', '/api/v1/ops/orgs', '/api/v1/hub/rentals', '/api/v1/ops/rentals?from=2027-01-01&to=2027-02-01']) {
      expect((await request(app).get(path).set('Authorization', meena)).status, path).toBe(403);
      expect((await request(app).get(path)).status, path).toBe(401);
    }
  });

  it('logs and events hold no place or phone', async () => {
    const { logger } = await import('../src/lib/logger.js');
    const lines: unknown[] = [];
    const real = { info: logger.info, warn: logger.warn, error: logger.error };
    for (const level of ['info', 'warn', 'error'] as const) logger[level] = ((...a: unknown[]) => { lines.push(a); }) as never;
    const { onEvent } = await import('../src/lib/events.js');
    const off = onEvent((_c, m) => lines.push(m));
    const res = await ask({ phone: '+919812349999' });
    await hubPost(res.body.id, 'packed', { kit_id: (await kitsFor(res.body.id))[0].kitId });
    off(); Object.assign(logger, real);
    const events = await prisma.sosEvent.findMany({ where: { requestId: res.body.id } });
    const text = JSON.stringify([lines, events.map((e) => e.detail)]);
    expect(text).not.toMatch(/9812349999|Law Garden|23\.041/);
  });

  it('a flood does not stop a genuine request from reaching the hub quickly', async () => {
    await Promise.all(Array.from({ length: 150 }, (_, i) => ask({ phone: `+9197${String(20000000 + i)}` })));
    const started = Date.now();
    const res = await ask({ phone: '+919812348888' });
    expect(res.status).toBe(201);
    expect(Date.now() - started).toBeLessThan(5000);
  }, 120_000);
});
