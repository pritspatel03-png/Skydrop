// Defects found by the Sprint 9 test pass; each one reproduced first by the testers.
import './s9env.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import * as sos from '../src/services/sos.js';

const app = createApp();
const asha = `Bearer ${signAccess({ sub: 'usr_fix_asha', role: 'hub_staff', hub_id: 'hub_fix', is_pharmacist: false })}`;
const PLACE = { lat: 12.9716, lng: 77.5946, label: 'Fix point', landmark: undefined };
sos.setSosDriver({ startFlight: async () => {}, command: async () => {} });
let n = 0;
const send = (body: object = {}, key = `fix-key-${++n}-${Date.now()}`) => request(app).post('/api/v1/sos/requests')
  .set('Idempotency-Key', key).send({ item_id: 'aed', call_choice: 'called', place: PLACE, phone: '+919822200001', ...body });

beforeAll(async () => {
  await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
    VALUES ('hub_fix','Fix','x',ST_MakePoint(77.5946,12.9716)::geography,'00:00','00:00',now()) ON CONFLICT DO NOTHING`;
  await prisma.user.upsert({ where: { id: 'usr_fix_asha' }, update: {}, create: { id: 'usr_fix_asha', role: 'hub_staff', phone: '+919777708001', name: 'Asha', hubId: 'hub_fix' } });
  await sos.setDuty('hub_fix', true);
});
afterAll(async () => { await sos.setDuty('hub_fix', false); });
beforeEach(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE sos_requests, sos_events, sos_vehicles, sos_kits, sos_timers, sos_handovers CASCADE');
  await prisma.rider.deleteMany({ where: { hubId: 'hub_fix' } });
  for (let i = 1; i <= 3; i++) await prisma.rider.create({ data: { id: `rdr_fix_${i}`, name: `R ${i}`, hubId: 'hub_fix', status: 'idle' } });
  for (const item of ['aed', 'first_aid_kit']) for (let i = 1; i <= 3; i++) await prisma.sosKit.create({ data: { id: `FIX-${item}-${i}`, hubId: 'hub_fix', itemId: item } });
});

describe('SOS defects', () => {
  it('a burst of 25 different people all get through and are dispatched or told no', async () => {
    const all = await Promise.all(Array.from({ length: 25 }, (_, i) => send({ phone: `+9198222${String(10000 + i)}` })));
    expect(all.map((r) => r.status)).toEqual(Array(25).fill(201));
    expect(await prisma.sosRequest.count({ where: { status: 'received', hubId: null } })).toBe(0);
  }, 60_000);
  it('a different item is a new request', async () => {
    const first = await send({ item_id: 'first_aid_kit' });
    const second = await send({ item_id: 'aed' });
    expect(second.status).toBe(201);
    expect(second.body.id).not.toBe(first.body.id);
  });
  it('a stranger with the phone and a nearby pin cannot read or cancel it', async () => {
    const mine = await send();
    const near = await send({ place: { ...PLACE, lat: PLACE.lat + 0.0005 } });
    expect(near.body.id).not.toBe(mine.body.id);
    const copy = await send(); // exact repeat with a new key: follow only
    expect(copy.body.id).toBe(mine.body.id);
    const as = (method: 'get' | 'post', path: string) => request(app)[method](`/api/v1/sos/requests/${mine.body.id}${path}`).set('X-SOS-Token', copy.body.access_token);
    expect((await as('get', '')).status).toBe(200);
    expect((await as('post', '/cancel')).status).toBe(404);
  });
  it('accepts a number typed without a country code', async () => {
    expect((await send({ phone: '98222 00009' })).status).toBe(201);
    expect((await send({ phone: '123' })).status).toBe(422);
  });
  it('two presses of Packed launch once, and a cancel cannot race it', async () => {
    const made = await send();
    const [v] = await prisma.sosVehicle.findMany({ where: { requestId: made.body.id } });
    const press = () => request(app).post(`/api/v1/hub/sos/${made.body.id}/packed`).set('Authorization', asha).send({ kit_id: v.kitId });
    const cancel = request(app).post(`/api/v1/sos/requests/${made.body.id}/cancel`).set('X-SOS-Token', made.body.access_token);
    await Promise.all([press(), press(), cancel]);
    expect(await prisma.sosVehicle.count({ where: { requestId: made.body.id, status: { in: ['assigned', 'moving'] } } })).toBe(0);
    expect(await prisma.sosEvent.count({ where: { requestId: made.body.id, what: 'packed' } })).toBeLessThanOrEqual(1);
  });
  it('the clock dispatches a request that was saved but never sent out', async () => {
    await prisma.sosRequest.create({ data: { id: 'SOS-9901', itemId: 'aed', lat: PLACE.lat, lng: PLACE.lng, phone: '+919822200002',
      idemKey: 'stranded', demo: true, sentAt: new Date(Date.now() - 60_000), progressAt: new Date() } });
    await sos.sosTick();
    expect((await sos.getRequest('SOS-9901')).hubId).toBe('hub_fix');
  });
  it('the ops history list never pushes a live request off', async () => {
    const old = new Date(Date.now() - 30 * 86400_000);
    await prisma.sosRequest.createMany({ data: Array.from({ length: 150 }, (_, i) => ({ id: `SOS-H${i}`, itemId: 'aed', idemKey: `h${i}`, status: 'closed', demo: true, sentAt: old, progressAt: old })) });
    const made = await send();
    expect((await sos.opsRequests('all')).items[0].id).toBe(made.body.id);
  });
});

describe('rental defects', () => {
  it('refuses a date that used to hang the server', async () => {
    const res = await request(app).get('/api/v1/rent/items/bp/availability?from=9999-12-30&to=9999-12-31');
    expect(res.status).toBe(400);
  });
  it('lets ops reach the cancel route', async () => {
    const ops = `Bearer ${signAccess({ sub: 'usr_fix_asha', role: 'admin', hub_id: null, is_pharmacist: false })}`;
    const res = await request(app).post('/api/v1/ops/rentals/RN-none/cancel').set('Authorization', ops);
    expect(res.body.error.code).toBe('BOOKING_NOT_FOUND'); // was the ownership check for every id
  });
});

describe('remaining defects', () => {
  it('a hospital item is collected from the sending site by road', async () => {
    await prisma.$executeRawUnsafe(`INSERT INTO organisations (id,name,status) VALUES ('org_fix','Fix Hospital','verified') ON CONFLICT DO NOTHING`);
    await prisma.orgSite.createMany({ skipDuplicates: true, data: [
      { id: 'site_fix_a', orgId: 'org_fix', name: 'A', lat: 12.99, lng: 77.60 }, { id: 'site_fix_b', orgId: 'org_fix', name: 'B', lat: 12.96, lng: 77.59 }] });
    await prisma.orgMember.createMany({ skipDuplicates: true, data: [{ orgId: 'org_fix', userId: 'usr_fix_asha', role: 'requester' }] });
    const item = (await import('../src/services/sos.js')).SOS_ITEMS.find((i) => !i.public)!;
    const { request: r } = await sos.createOrgRequest('usr_fix_asha', { from_site_id: 'site_fix_a', to_site_id: 'site_fix_b', item_id: item.id, qty: 1,
      cold_box: true, receiver_name: 'Ward 2', reference: 'REF-1' }, 'org-fix-1');
    await sos.packed(r.id, { id: 'usr_fix_asha', role: 'hub_staff', hubId: 'hub_fix' }, undefined);
    const vehicles = await prisma.sosVehicle.findMany({ where: { requestId: r.id } });
    expect(vehicles.map((v) => v.kind)).toEqual(['rider']);
    const route = vehicles[0].route as { lat: number }[];
    expect(route.some((p) => Math.abs(p.lat - 12.99) < 1e-3)).toBe(true);
  });
  it('a used kit can be checked back in', async () => {
    await prisma.sosKit.update({ where: { id: 'FIX-aed-1' }, data: { status: 'used' } });
    expect((await sos.hubRequests({ id: 'usr_fix_asha', role: 'hub_staff', hubId: 'hub_fix' })).used_kits).toEqual(['FIX-aed-1']);
    expect((await request(app).post('/api/v1/hub/sos/kits/FIX-aed-1/checked').set('Authorization', asha)).status).toBeLessThan(300);
    expect((await prisma.sosKit.findUniqueOrThrow({ where: { id: 'FIX-aed-1' } })).status).toBe('ready');
  });
});
