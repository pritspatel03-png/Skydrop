import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { ASSUMPTION_DEFAULTS, bikeRoute, costTrip } from '../src/services/compare.js';
import { quietHours, runRefillJob, saveRefillSettings, sendTime } from '../src/services/refill.js';
import { packedHubOrder } from '../src/services/hubOrders.js';

const app = createApp();
const token = (id: string, role: string, hubId: string | null = null) =>
  `Bearer ${signAccess({ sub: id, role, hub_id: hubId, is_pharmacist: false })}`;
const admin = token('usr_s8admin', 'admin');
const dispatcher = token('usr_s8disp', 'dispatcher');
const customer = token('usr_s8cust', 'customer');
const staff = token('usr_s8staff', 'hub_staff', 'hub_s8');
const DAY = 86400000;

// The ML service is stubbed; its own behaviour is covered by services/ml/tests.
function stubMl() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    const path = String(url);
    const body = JSON.parse(String(init?.body ?? '{}'));
    const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
    if (path.includes('/refill/predict')) {
      return json({ items: body.items.map((i: { key: string }) => ({
        key: i.key, status: 'OK', regular: true, interval_days: 30,
        runout_from: new Date(Date.now() + 2 * DAY).toISOString().slice(0, 10),
        runout_to: new Date(Date.now() + 6 * DAY).toISOString().slice(0, 10),
      })) });
    }
    if (path.includes('/coldchain/risk')) {
      return json({ options: [], recommended: 'insulated_2_packs', drone_paused: body.outside_c > 38 });
    }
    throw new Error('ML offline');
  });
}

async function point(table: 'hubs' | 'drop_points', id: string, lat: number) {
  if (table === 'hubs') {
    await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
      VALUES (${id},'S8 Hub','x',ST_MakePoint(72.55,${lat})::geography,'00:00','23:59',now())`;
  } else {
    await prisma.$executeRaw`INSERT INTO drop_points (id,name,type,location,"hubId","updatedAt")
      VALUES (${id},'S8 Locker','locker',ST_MakePoint(72.55,${lat})::geography,'hub_s8',now())`;
  }
}

async function order(id: string, productId: string, daysAgo: number, extra: Record<string, unknown> = {}) {
  const at = new Date(Date.now() - daysAgo * DAY);
  await prisma.order.create({ data: {
    id, userId: 'usr_s8cust', hubId: 'hub_s8', dropPointId: 'dp_s8', status: 'delivered', paymentStatus: 'paid',
    createdAt: at, deliveredAt: at, ...extra,
    items: { create: [{ productId, qty: 1, unitPricePaise: 100, weightG: 20 }] },
  } });
}

beforeAll(async () => {
  await point('hubs', 'hub_s8', 23.03);
  await point('drop_points', 'dp_s8', 23.05);
  for (const [id, role, phone] of [['usr_s8cust', 'customer', '+919999908001'], ['usr_s8staff', 'hub_staff', '+919999908002']] as const) {
    await prisma.user.create({ data: { id, role, phone, hubId: role === 'hub_staff' ? 'hub_s8' : null } });
  }
  await prisma.category.upsert({ where: { id: 'cat_medicines' }, update: {}, create: { id: 'cat_medicines', nameEn: 'M', nameGu: 'M', nameHi: 'M' } });
  const product = (id: string, coldChain = false) => prisma.product.create({ data: {
    id, sku: id, nameEn: id, nameGu: id, nameHi: id, categoryId: 'cat_medicines', weightG: 20, pricePaise: 100, mrpPaise: 100, coldChain,
  } });
  await product('prd_s8pill');
  await product('prd_s8cold', true);
  await order('ord_s8a', 'prd_s8pill', 60);
  await order('ord_s8b', 'prd_s8pill', 30);
  await order('ord_s8c', 'prd_s8cold', 0, { status: 'packing', deliveredAt: null, mode: 'drone' });
  stubMl();
});
afterAll(() => vi.restoreAllMocks());

describe('S8-BE-01 drone vs bike', () => {
  const facts = { drone_min: 9, drone_km: 4, bike_km: 6, bike_ride_min: 15, hour: 19, bike_source: 'fallback' };

  it('unit tests for cost formulas', () => {
    const out = costTrip(facts, ASSUMPTION_DEFAULTS);
    expect(out.drone.cost_inr).toBe(36.5); // 15 + 3.5*4 + (250/5)*(9/60)
    expect(out.bike.cost_inr).toBe(55); // 40 + 2.5*6
    expect(out.bike.eta_min).toBe(27); // 15*1.6 + 3
    expect(out.savings.co2_g).toBe(210 - 12);
  });

  it('if ORS fails, the response still returns with bike_source fallback', async () => {
    process.env.ORS_API_KEY = 'test';
    const route = await bikeRoute('pair-x', { lat: 23, lng: 72 }, { lat: 23.1, lng: 72 }, 1000);
    delete process.env.ORS_API_KEY;
    expect(route).toMatchObject({ source: 'fallback', km: 1.4 });
    const res = await request(app).post('/api/v1/compare/drone-vs-bike').set('Authorization', dispatcher)
      .send({ hub_id: 'hub_s8', drop_point_id: 'dp_s8', hour: 19, payload_g: 500 });
    expect(res.status).toBe(200);
    expect(res.body.bike_source).toBe('fallback');
  });

  it('changing bike_cost_per_delivery_inr changes results immediately', async () => {
    const day = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    const get = () => request(app).get(`/api/v1/insights/comparison-summary?from=${day}&to=${today}&hub_id=hub_s8`).set('Authorization', admin);
    const before = await get();
    const put = await request(app).put('/api/v1/ops/settings/cost-assumptions').set('Authorization', admin)
      .send({ ...ASSUMPTION_DEFAULTS, bike_cost_per_delivery_inr: 140 });
    expect(put.body.version).toBe(2);
    const after = await get();
    expect(after.body.orders).toBeGreaterThan(0);
    expect(after.body.avg.bike_cost_inr - before.body.avg.bike_cost_inr).toBeCloseTo(100, 0);
    expect(after.body.sample_trip.drone_route.type).toBe('LineString');
  });

  it.each([
    ['HUB_NOT_FOUND', 404, { hub_id: 'hub_none', drop_point_id: 'dp_s8' }],
    ['DROP_POINT_NOT_FOUND', 404, { hub_id: 'hub_s8', drop_point_id: 'dp_none' }],
    ['ROUTE_NOT_FEASIBLE', 422, { hub_id: 'hub_s8', drop_point_id: 'dp_s8', payload_g: 9000 }],
  ])('returns %s', async (code, status, body) => {
    const res = await request(app).post('/api/v1/compare/drone-vs-bike').set('Authorization', admin).send({ hour: 9, ...body });
    expect([res.status, res.body.error.code]).toEqual([status, code]);
  });

  it('returns RANGE_TOO_LONG, VALUE_OUT_OF_RANGE and FORBIDDEN', async () => {
    const range = await request(app).get('/api/v1/insights/comparison-summary?from=2024-01-01&to=2026-12-01').set('Authorization', admin);
    expect(range.body.error.code).toBe('RANGE_TOO_LONG');
    const bad = await request(app).put('/api/v1/ops/settings/cost-assumptions').set('Authorization', admin)
      .send({ ...ASSUMPTION_DEFAULTS, drones_per_operator: 0 });
    expect(bad.body.error.code).toBe('VALUE_OUT_OF_RANGE');
    const forbidden = await request(app).put('/api/v1/ops/settings/cost-assumptions').set('Authorization', dispatcher).send(ASSUMPTION_DEFAULTS);
    expect(forbidden.status).toBe(403);
  });
});

describe('S8-ML-01 hub plan API', () => {
  it('rejects out-of-range k and range before calling the solver', async () => {
    for (const [body, code] of [[{ k: 11 }, 'K_OUT_OF_RANGE'], [{ k: 3, range_km: 20 }, 'RANGE_OUT_OF_RANGE']] as const) {
      const res = await request(app).post('/api/v1/insights/hub-plan').set('Authorization', admin).send(body);
      expect([res.status, res.body.error.code]).toEqual([422, code]);
    }
  });
});

describe('S8-BE-02 refill reminders', () => {
  it('is off by default; nothing is scheduled without opt-in', async () => {
    await runRefillJob(new Date());
    expect(await prisma.refillReminder.count()).toBe(0);
    const res = await request(app).get('/api/v1/me/refill-suggestions').set('Authorization', customer);
    expect(res.body.items).toEqual([]);
  });

  it('toggles persist and turning off deletes pending reminders', async () => {
    const on = await request(app).put('/api/v1/me/refill-settings').set('Authorization', customer)
      .send({ product_id: 'prd_s8pill', enabled: true, days_before: 5 });
    expect(on.body.items[0]).toMatchObject({ product_id: 'prd_s8pill', enabled: true, cadence_days: 30 });
    expect(on.body.days_before).toBe(5);
    const shown = await request(app).get('/api/v1/me/refill-suggestions').set('Authorization', customer);
    expect(shown.body.items[0].basis).toBe('2 past orders, every ~30 days');
    await prisma.refillReminder.create({ data: { userId: 'usr_s8cust', productId: 'prd_s8pill', lastOrderAt: new Date(0),
      runoutFrom: new Date(), runoutTo: new Date(), sendAt: new Date(Date.now() + DAY) } });
    await saveRefillSettings('usr_s8cust', { product_id: 'prd_s8pill', enabled: false });
    expect(await prisma.refillReminder.count({ where: { sentAt: null } })).toBe(0);
  });

  it('quiet hours are respected', async () => {
    const night = new Date('2026-12-01T22:30:00+05:30');
    const morning = new Date('2026-12-02T08:05:00+05:30');
    expect([quietHours(night), quietHours(morning)]).toEqual([true, false]);
    await prisma.refillReminder.create({ data: { userId: 'usr_s8cust', productId: 'prd_s8cold', lastOrderAt: new Date(1),
      runoutFrom: new Date('2026-12-05'), runoutTo: new Date('2026-12-08'), sendAt: new Date('2026-12-01T10:00:00+05:30') } });
    expect((await runRefillJob(night)).released).toBe(0);
    expect((await runRefillJob(morning)).released).toBe(1);
    expect(sendTime('2026-12-20', 3, night).toISOString()).toBe('2026-12-17T04:30:00.000Z');
  });
});

describe('S8-FE-05 cold box', () => {
  const user = { id: 'usr_s8staff', role: 'hub_staff', hubId: 'hub_s8' } as never;

  it('hand-over is blocked until the box is confirmed for cold orders', async () => {
    await expect(packedHubOrder(user, 'ord_s8c', 20, ['prd_s8cold'])).rejects.toMatchObject({ code: 'COLD_BOX_REQUIRED' });
    const card = await request(app).get('/api/v1/hub/orders/ord_s8c/coldbox').set('Authorization', staff);
    expect(card.body).toMatchObject({ required: true, recommended: 'insulated_2_packs', confirmed: null });
  });

  it('confirming when it is too hot for a drone sends the order by bike', async () => {
    await prisma.weatherObservation.create({ data: { observedAt: new Date(), tempC: 41 } });
    const res = await request(app).post('/api/v1/hub/orders/ord_s8c/coldbox').set('Authorization', staff)
      .send({ box: 'insulated_2_packs', ice_packs: 2 });
    expect(res.body.confirmed).toMatchObject({ box: 'insulated_2_packs', ice_packs: 2 });
    expect((await prisma.order.findUniqueOrThrow({ where: { id: 'ord_s8c' } })).mode).toBe('bike');
  });
});

describe('S8-FE-04 delivery photo review', () => {
  it('decisions are logged', async () => {
    await prisma.upload.create({ data: { id: 'pod_S8TEST', userId: 'usr_s8staff', kind: 'pod', storageKey: 'x', mime: 'image/jpeg' } });
    await prisma.deliveryPhoto.create({ data: { id: 'pod_S8TEST', orderId: 'ord_s8a', uploadedBy: 'usr_s8staff', phash: '0',
      lat: 23, lng: 72, capturedAt: new Date(), result: 'REVIEW', reasons: ['FAR_FROM_DROP'], checks: [] } });
    const res = await request(app).post('/api/v1/ops/delivery-photos/pod_S8TEST/decision').set('Authorization', dispatcher)
      .send({ decision: 'looks_fine' });
    expect(res.body.decision).toBe('looks_fine');
    expect(await prisma.auditLog.count({ where: { action: 'photo_review', entityId: 'pod_S8TEST' } })).toBe(1);
    const list = await request(app).get('/api/v1/ops/delivery-photos').set('Authorization', dispatcher);
    expect(list.body.waiting_review).toBe(0);
  });

  it('a failed check stores nothing', async () => {
    await prisma.order.update({ where: { id: 'ord_s8b' }, data: { arrivedAt: new Date() } });
    const before = await prisma.upload.count({ where: { kind: 'pod' } });
    const res = await request(app).post('/api/v1/hub/orders/ord_s8b/photo').set('Authorization', staff)
      .field('lat', '23.05').field('lng', '72.55').field('captured_at', new Date().toISOString())
      .attach('file', Buffer.from('ffd8ffe000', 'hex'), 'p.jpg');
    expect(res.body.error.code).toBe('ML_SERVICE_ERROR');
    expect(await prisma.upload.count({ where: { kind: 'pod' } })).toBe(before);
  });
});

describe('security fixes', () => {
  it('a malformed JSON body is a 400, not a 500', async () => {
    const res = await request(app).post('/api/v1/compare/drone-vs-bike').set('Authorization', dispatcher)
      .set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('hub-plan is limited to 10 runs a minute per user', async () => {
    const user = token(`usr_rl${Date.now()}`, 'dispatcher');
    const call = () => request(app).post('/api/v1/insights/hub-plan').set('Authorization', user).send({ k: 'a' });
    for (let i = 0; i < 10; i++) expect((await call()).status).toBe(400); // validation, but it counted
    const blocked = await call();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});
