// S9-SEC-01: every new route has a role test and an owner test; a flood never blocks a real SOS; logs hold no place or phone.
import './s9env.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import pino from 'pino';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { redactPaths } from '../src/lib/logger.js';
import { setDuty } from '../src/services/sos.js';

const app = createApp();
const token = (id: string, role: string, hubId: string | null = null) => `Bearer ${signAccess({ sub: id, role, hub_id: hubId, is_pharmacist: false })}`;
const customer = token('usr_sec_c', 'customer');
const stranger = token('usr_sec_x', 'customer');

const HUB = ['post /hub/sos/duty', 'get /hub/sos', 'post /hub/sos/kits/KIT-1/checked', ...['acknowledge', 'hand-over', 'packed', 'in-hand', 'close', 'cannot-deliver', 'link', 'call', 'handover'].map((a) => `post /hub/sos/SOS-1/${a}`),
  'get /hub/rentals', ...['photos', 'check-out', 'dispatch', 'delivered', 'inspect'].map((a) => `post /hub/rentals/RN-1/${a}`),
  'post /rider/rentals/RN-1/pickup', 'post /rider/rentals/RN-1/absent', ...['cleaned', 'safety-check', 'repair'].map((a) => `post /hub/assets/BP-01/${a}`)];
const OPS = ['get /ops/sos', 'get /ops/sos/reserve', 'post /ops/sos/SOS-1/call', 'post /ops/sos/SOS-1/send-rider', 'post /ops/sos/SOS-1/cannot-deliver', 'get /ops/orgs',
  'post /ops/orgs/org_1/verify', 'delete /org/org_1/members/usr_1', 'get /ops/rentals', ...['damage-decision', 'move', 'cancel', 'pause-fees'].map((a) => `post /ops/rentals/RN-1/${a}`)];
const SIGNED_IN = ['get /org/me', 'post /org/sos/requests', 'get /org/sos/requests/SOS-1', 'post /org/sos/requests/SOS-1/handover', 'get /rent/bookings', 'post /rent/bookings',
  'get /rent/bookings/RN-1', ...['pay', 'extend', 'extend-quote', 'cancel', 'return', 'return/cancel', 'damage-reply'].map((a) => `post /rent/bookings/RN-1/${a}`), 'get /me/activity', 'post /me/push-token', 'delete /me/push-token'];

const call = (route: string, auth?: string) => {
  const [method, path] = route.split(' ');
  const r = request(app)[method as 'get' | 'post' | 'delete'](`/api/v1${path}`);
  return auth ? r.set('Authorization', auth) : r;
};

beforeAll(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE sos_requests, sos_events, sos_vehicles, sos_kits, sos_timers, sos_handovers CASCADE');
  await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
    VALUES ('hub_sec','Hub','x',ST_MakePoint(72.55,23.03)::geography,'00:00','00:00',now()) ON CONFLICT DO NOTHING`;
  await setDuty('hub_sec', true);
});
afterAll(async () => { await setDuty('hub_sec', false); });

describe('S9-SEC-01 access', () => {
  it('AC1 nothing new answers without a login', async () => {
    for (const route of [...HUB, ...OPS, ...SIGNED_IN]) expect([route, (await call(route)).status]).toEqual([route, 401]);
  });
  it('AC1 a customer gets no hub or ops route', async () => {
    for (const route of [...HUB, ...OPS]) expect([route, (await call(route, customer)).status]).toEqual([route, 403]);
  });
  it('AC1 another person cannot open a request without its token', async () => {
    const made = await request(app).post('/api/v1/sos/requests').set('Idempotency-Key', 'sec-owner-1')
      .send({ item_id: 'aed', place: { lat: 23.03, lng: 72.55 }, phone: '+919800012345' });
    expect(made.status).toBe(201);
    for (const route of [`get /sos/requests/${made.body.id}`, `post /sos/requests/${made.body.id}/cancel`]) {
      expect((await call(route, stranger)).status).toBe(404);
      expect((await call(route).set('X-SOS-Token', `${Date.now() + 1e6}.${'0'.repeat(64)}`)).status).toBe(404);
    }
  });
});

describe('S9-SEC-01 flood', () => {
  it('AC2 1,000 requests do not stop a genuine one reaching the hub within 5 seconds', async () => {
    const send = (i: number, phone: string) => request(app).post('/api/v1/sos/requests').set('Idempotency-Key', `flood-${i}-key`)
      .send({ item_id: 'aed', place: { lat: 23.03, lng: 72.55 }, phone });
    const flood = (async () => {
      for (let i = 0; i < 1000; i += 50) await Promise.all(Array.from({ length: 50 }, (_, j) => send(i + j, '+919800000001')));
    })();
    await new Promise((r) => setTimeout(r, 300));
    const started = Date.now();
    const genuine = await send(5000, '+919800000002');
    expect(genuine.status).toBe(201);
    expect(Date.now() - started).toBeLessThan(5000);
    await flood;
  }, 120_000);
});

describe('S9-SEC-01 logs', () => {
  it('AC3 request logs drop the place, phone, landmark and SOS token', () => {
    const lines: string[] = [];
    const probe = pino({ redact: { paths: redactPaths, remove: true } }, { write: (l: string) => void lines.push(l) });
    probe.info({ req: { headers: { 'x-sos-token': 'tok' }, body: { phone: '+919800012345', place: { lat: 23.03 }, landmark: 'gate' } } });
    expect(lines.join('')).not.toMatch(/tok"|9800012345|23\.03|gate/);
  });
});
