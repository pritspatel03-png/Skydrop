import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { startGround, tickGround } from '../src/services/ground.js';
import { recoverDispatch } from '../src/services/dispatch.js';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';

const app = createApp();
const USER = 'usr_ot';
const auth = `Bearer ${signAccess({ sub: USER, role: 'customer', hub_id: null, is_pharmacist: false })}`;
const HUB = 'hub_ot';

beforeAll(async () => {
  await prisma.user.create({ data: { id: USER, phone: '+919999900099', role: 'customer', language: 'en' } });
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
     VALUES ('${HUB}','Order Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'08:00','22:00',now())`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('dp_ot','Order Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',false,0,true,'07:00-22:00',true,now())`,
  );
  await prisma.category.create({ data: { id: 'cat_ot', nameEn: 'C', nameGu: '', nameHi: '', sort: 8 } });
  await prisma.product.createMany({
    data: [
      { id: 'prd_ot_a', sku: 'OTA', nameEn: 'Item A', nameGu: '', nameHi: 'Item A', categoryId: 'cat_ot', weightG: 40, pricePaise: 3200, mrpPaise: 3300, lengthMm: 50, widthMm: 50, heightMm: 30 },
      { id: 'prd_ot_last', sku: 'OTL', nameEn: 'Last Unit', nameGu: '', nameHi: 'Last Unit', categoryId: 'cat_ot', weightG: 40, pricePaise: 5000, mrpPaise: 5100, lengthMm: 50, widthMm: 50, heightMm: 30 },
    ],
  });
  await prisma.inventory.createMany({
    data: [
      { hubId: HUB, productId: 'prd_ot_a', quantity: 50, reserved: 0 },
      { hubId: HUB, productId: 'prd_ot_last', quantity: 1, reserved: 0 },
    ],
  });
});

afterAll(async () => {
  await prisma.riderAssignment.deleteMany({ where: { riderId: 'rider_ot' } });
  await prisma.rider.deleteMany({ where: { id: 'rider_ot' } });
  await prisma.$executeRawUnsafe(`DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory_movements WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM orders WHERE "userId"='${USER}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM products WHERE "categoryId"='cat_ot'`);
  await prisma.$executeRawUnsafe(`DELETE FROM categories WHERE id='cat_ot'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drop_points WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='${HUB}'`);
  await prisma.user.delete({ where: { id: USER } });
  await prisma.$disconnect();
});

const place = (key: string | null, body: Record<string, unknown>) => {
  const r = request(app).post('/api/v1/orders').set('Authorization', auth);
  if (key) r.set('Idempotency-Key', key);
  return r.send(body);
};
const cardOrder = (items: unknown) => ({ drop_point_id: 'dp_ot', items, priority: false, payment_method: 'card' });

describe('S1-BE-08 create order', () => {
  it('creates an order, writes a placed event, reserves stock, hashes OTP (AC3/AC4)', async () => {
    const res = await place('key-1', cardOrder([{ product_id: 'prd_ot_a', qty: 2 }]));
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('placed');
    expect(res.body.payment).toMatchObject({ status: 'pending', method: 'card' });
    expect(res.body.totals.total_paise).toBeGreaterThan(0);

    const events = await prisma.orderEvent.findMany({ where: { orderId: res.body.id } });
    expect(events.some((e) => e.status === 'placed')).toBe(true);

    const inv = await prisma.inventory.findUnique({ where: { hubId_productId: { hubId: HUB, productId: 'prd_ot_a' } } });
    expect(inv!.reserved).toBe(2);

    const order = await prisma.order.findUnique({ where: { id: res.body.id } });
    expect(order!.otpHash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{64}$/); // salt:sha256, no plain OTP
  });

  it('same Idempotency-Key returns the same order once (AC2)', async () => {
    const first = await place('key-dup', cardOrder([{ product_id: 'prd_ot_a', qty: 1 }]));
    const second = await place('key-dup', cardOrder([{ product_id: 'prd_ot_a', qty: 1 }]));
    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.id).toBe(first.body.id);
    const count = await prisma.order.count({ where: { userId: USER, idempotencyKey: 'key-dup' } });
    expect(count).toBe(1);
  });

  it('two parallel requests for the last unit: one 201, one 409 STOCK_CHANGED (AC1)', async () => {
    const [a, b] = await Promise.all([
      place('race-a', cardOrder([{ product_id: 'prd_ot_last', qty: 1 }])),
      place('race-b', cardOrder([{ product_id: 'prd_ot_last', qty: 1 }])),
    ]);
    const statuses = [a.status, b.status].sort();
    expect(statuses).toEqual([201, 409]);
    const loser = a.status === 409 ? a : b;
    expect(loser.body.error.code).toBe('STOCK_CHANGED');
    expect(loser.body.error.details.lines[0]).toMatchObject({ product_id: 'prd_ot_last', available_qty: 0 });
  });

  it('demo payment moves straight to paid', async () => {
    const res = await place('key-demo', { ...cardOrder([{ product_id: 'prd_ot_a', qty: 1 }]), payment_method: 'demo' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('paid');
    expect(res.body.payment.status).toBe('paid');
  });

  it('missing Idempotency-Key returns 400', async () => {
    const res = await place(null, cardOrder([{ product_id: 'prd_ot_a', qty: 1 }]));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('MISSING_IDEMPOTENCY_KEY');
  });
});

it('rejects split lines exceeding the per-product limit', async () => {
  await prisma.product.update({ where: { id: 'prd_ot_a' }, data: { maxQtyPerOrder: 2 } });
  const result = await place('split', cardOrder(Array(2).fill({ product_id: 'prd_ot_a', qty: 2 })));
  expect(result.status).toBe(422);
});

it('uses the ground promise, recovers once, releases the rider once and never launches a flight', async () => {
  await prisma.rider.create({ data: { id: 'rider_ot', name: 'Test rider', hubId: HUB, status: 'idle' } });
  const result = await place('ground', cardOrder([{ product_id: 'prd_ot_a', qty: 1 }]));
  expect(result.body.estimate.mode).toBe('bike');
  const orderId = result.body.id;
  await prisma.order.update({ where: { id: orderId }, data: { status: 'ready' } });
  await startGround(orderId);
  expect(await prisma.riderAssignment.count({ where: { orderId } })).toBe(0);
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: 'paid' } });
  await Promise.all([recoverDispatch(), startGround(orderId)]);
  expect(await prisma.riderAssignment.count({ where: { orderId } })).toBe(1);
  expect(await prisma.flight.count({ where: { orderId } })).toBe(0);
  await tickGround();
  await prisma.riderAssignment.updateMany({ where: { orderId }, data: { plannedDropAt: new Date(Date.now()-1000) } });
  await Promise.all([tickGround(),tickGround()]);
  expect(await prisma.order.findUnique({ where: { id: orderId } })).toMatchObject({ status: 'arrived', mode: 'bike' });
  expect(await prisma.rider.findUnique({ where: { id: 'rider_ot' } })).toMatchObject({ status: 'idle', deliveriesToday: 1 });
});
