import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { computeQuote, DEFAULT_SETTINGS, type ResolvedProduct } from '../src/services/cart.js';

const app = createApp();
const auth = `Bearer ${signAccess({ sub: 'usr_c', role: 'customer', hub_id: null, is_pharmacist: false })}`;

const prod = (id: string, over: Partial<ResolvedProduct> = {}): ResolvedProduct => ({
  id, name: id, unitPricePaise: 1000, weightG: 100, maxDimMm: 50,
  needsPrescription: false, maxQtyPerOrder: 10, availableQty: 50, ...over,
});

describe('S1-BE-07 cart totals (pure, AC3)', () => {
  const base = {
    priority: false, serviceable: true, hubClosed: false,
    holds: [] as never[], settings: DEFAULT_SETTINGS,
  };
  const cases = [
    { items: [{ product_id: 'a', qty: 1 }], sub: 1000, weight: 100 + 150 },
    { items: [{ product_id: 'a', qty: 2 }], sub: 2000, weight: 200 + 150 },
    { items: [{ product_id: 'a', qty: 1 }, { product_id: 'b', qty: 3 }], sub: 1000 + 3 * 2500, weight: 100 + 3 * 300 + 150 },
    { items: [{ product_id: 'b', qty: 2 }], sub: 5000, weight: 600 + 150 },
    { items: [{ product_id: 'a', qty: 5 }], sub: 5000, weight: 500 + 150 },
  ];
  const products = new Map([
    ['a', prod('a', { unitPricePaise: 1000, weightG: 100 })],
    ['b', prod('b', { unitPricePaise: 2500, weightG: 300 })],
  ]);

  it.each(cases)('case %# totals add up exactly', (c) => {
    const q = computeQuote({ ...base, products, items: c.items });
    expect(q.subtotal_paise).toBe(c.sub);
    expect(q.total_weight_g).toBe(c.weight);
    expect(q.total_paise).toBe(c.sub + DEFAULT_SETTINGS.deliveryFeePaise);
  });

  it('priority adds the priority fee', () => {
    const q = computeQuote({ ...base, priority: true, products, items: [{ product_id: 'a', qty: 1 }] });
    expect(q.priority_fee_paise).toBe(DEFAULT_SETTINGS.priorityFeePaise);
    expect(q.total_paise).toBe(1000 + DEFAULT_SETTINGS.deliveryFeePaise + DEFAULT_SETTINGS.priorityFeePaise);
  });

  it('GST is the 5% inclusive component of the subtotal and does not change the total', () => {
    const q = computeQuote({ ...base, products, items: [{ product_id: 'b', qty: 2 }] }); // subtotal 5000
    expect(q.gst_paise).toBe(Math.round((5000 * 5) / 105)); // 238
    expect(q.total_paise).toBe(5000 + DEFAULT_SETTINGS.deliveryFeePaise); // GST not added on top
  });
});

const HUB = 'hub_cq';
beforeAll(async () => {
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
     VALUES ('${HUB}','Cart Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'08:00','22:00',now())`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('dp_cq','Cart Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',false,0,true,'07:00-22:00',true,now())`,
  );
  await prisma.category.create({ data: { id: 'cat_cq', nameEn: 'C', nameGu: '', nameHi: '', sort: 9 } });
  const mk = (id: string, weightG: number, price: number, rx = false) => ({
    id, sku: id.toUpperCase(), nameEn: id, nameGu: '', nameHi: id, categoryId: 'cat_cq',
    weightG, pricePaise: price, mrpPaise: price + 100, maxQtyPerOrder: 10, needsPrescription: rx,
    lengthMm: 50, widthMm: 50, heightMm: 30,
  });
  await prisma.product.createMany({
    data: [mk('prd_cq_heavy', 1500, 5000), mk('prd_cq_norm', 40, 3200), mk('prd_cq_low', 20, 1000), mk('prd_cq_rx', 20, 7000, true)],
  });
  await prisma.inventory.createMany({
    data: [
      { hubId: HUB, productId: 'prd_cq_heavy', quantity: 10, reserved: 0 },
      { hubId: HUB, productId: 'prd_cq_norm', quantity: 50, reserved: 0 },
      { hubId: HUB, productId: 'prd_cq_low', quantity: 2, reserved: 0 },
      { hubId: HUB, productId: 'prd_cq_rx', quantity: 10, reserved: 0 },
    ],
  });
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM inventory WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM products WHERE "categoryId"='cat_cq'`);
  await prisma.$executeRawUnsafe(`DELETE FROM categories WHERE id='cat_cq'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drop_points WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='${HUB}'`);
  await prisma.$disconnect();
});

const quote = (items: unknown, priority = false) =>
  request(app).post('/api/v1/cart/quote').set('Authorization', auth).send({ drop_point_id: 'dp_cq', items, priority });

describe('S1-BE-07 cart quote (integration)', () => {
  it('3 kg cart -> within_payload=false + OVER_PAYLOAD (AC1)', async () => {
    const res = await quote([{ product_id: 'prd_cq_heavy', qty: 2 }]); // 3000 g + box
    expect(res.status).toBe(200);
    expect(res.body.within_payload).toBe(false);
    expect(res.body.blocking_reasons).toContain('OVER_PAYLOAD');
    expect(res.body.hub_id).toBe(HUB);
    expect(res.body.estimate.drone_eta_min).toBeGreaterThan(0);
  });

  it('qty above available -> line.ok=false OUT_OF_STOCK (AC2)', async () => {
    const res = await quote([{ product_id: 'prd_cq_low', qty: 5 }]);
    expect(res.status).toBe(200);
    const line = res.body.lines[0];
    expect(line.ok).toBe(false);
    expect(line.issue).toBe('OUT_OF_STOCK');
    expect(res.body.blocking_reasons).toContain('OUT_OF_STOCK');
  });

  it('a prescription item blocks checkout', async () => {
    const res = await quote([{ product_id: 'prd_cq_rx', qty: 1 }]);
    expect(res.body.needs_prescription).toBe(true);
    expect(res.body.blocking_reasons).toContain('PRESCRIPTION_REQUIRED');
  });

  it('a normal cart is clear', async () => {
    const res = await quote([{ product_id: 'prd_cq_norm', qty: 2 }]);
    expect(res.body.within_payload).toBe(true);
    expect(res.body.blocking_reasons).toEqual([]);
    expect(res.body.total_paise).toBe(2 * 3200 + DEFAULT_SETTINGS.deliveryFeePaise);
  });

  it('empty items -> 400 EMPTY_CART (AC4)', async () => {
    const res = await quote([]);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EMPTY_CART');
  });

  it('unknown drop point -> 404', async () => {
    const res = await request(app).post('/api/v1/cart/quote').set('Authorization', auth)
      .send({ drop_point_id: 'dp_nope', items: [{ product_id: 'prd_cq_norm', qty: 1 }] });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('DROP_POINT_NOT_FOUND');
  });
});
