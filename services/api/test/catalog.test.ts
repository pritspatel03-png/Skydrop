import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';

const app = createApp();
const auth = `Bearer ${signAccess({ sub: 'usr_c', role: 'customer', hub_id: null, is_pharmacist: false })}`;
const HUB = 'hub_ct';

beforeAll(async () => {
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
     VALUES ('${HUB}','Catalog Hub','a',ST_GeogFromText('SRID=4326;POINT(72.58 23.03)'),'08:00','22:00',now())`,
  );
  await prisma.category.createMany({
    data: [
      { id: 'cat_ct', nameEn: 'Medicines', nameGu: 'દવાઓ', nameHi: 'दवाइयाँ', icon: 'pill', sort: 1 },
      { id: 'cat_pg', nameEn: 'Paging', nameGu: '', nameHi: '', icon: 'x', sort: 2 },
    ],
  });
  const mk = (id: string, sku: string, en: string, gu: string, cat: string) => ({
    id, sku, nameEn: en, nameGu: gu, nameHi: en, categoryId: cat, weightG: 20,
    pricePaise: 3200, mrpPaise: 3500, maxQtyPerOrder: 5, imageUrl: '/x.png',
  });
  await prisma.product.createMany({
    data: [
      mk('prd_ct_para', 'CTPARA', 'Paracetamol 500mg', 'પેરાસિટામોલ', 'cat_ct'),
      mk('prd_ct_ibu', 'CTIBU', 'Ibuprofen 400mg', 'આઇબુપ્રોફેન', 'cat_ct'),
      ...[1, 2, 3, 4, 5].map((n) => mk(`prd_pg_${n}`, `PG${n}`, `Paging Item ${n}`, '', 'cat_pg')),
    ],
  });
  await prisma.inventory.createMany({
    data: ['prd_ct_para', 'prd_ct_ibu', 'prd_pg_1', 'prd_pg_2', 'prd_pg_3', 'prd_pg_4', 'prd_pg_5'].map(
      (productId) => ({ hubId: HUB, productId, quantity: 50, reserved: 0 }),
    ),
  });
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM inventory WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM products WHERE "categoryId" IN ('cat_ct','cat_pg')`);
  await prisma.$executeRawUnsafe(`DELETE FROM categories WHERE id IN ('cat_ct','cat_pg')`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='${HUB}'`);
  await prisma.$disconnect();
});

describe('S1-BE-06 catalog', () => {
  it('typo search returns Paracetamol first (AC1)', async () => {
    const res = await request(app)
      .get(`/api/v1/products?hub_id=${HUB}&query=paracetmol&category=cat_ct`)
      .set('Authorization', auth);
    expect(res.status).toBe(200);
    expect(res.body.items[0].id).toBe('prd_ct_para');
    expect(res.body.items[0]).toMatchObject({ in_stock: true, available_qty: 50 });
  });

  it('English catalog ignores legacy language headers', async () => {
    const res = await request(app)
      .get(`/api/v1/products?hub_id=${HUB}&category=cat_ct`)
      .set('Authorization', auth)
      .set('Accept-Language', 'gu');
    const para = res.body.items.find((p: { id: string }) => p.id === 'prd_ct_para');
    expect(para.name).toBe('Paracetamol 500mg');
  });

  it("query 'a' returns 400 QUERY_TOO_SHORT (AC3)", async () => {
    const res = await request(app).get(`/api/v1/products?hub_id=${HUB}&query=a`).set('Authorization', auth);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('QUERY_TOO_SHORT');
  });

  it('paging with limit=2 returns each product exactly once (AC4)', async () => {
    const seen: string[] = [];
    let cursor = '';
    for (let i = 0; i < 10; i++) {
      const url = `/api/v1/products?hub_id=${HUB}&category=cat_pg&limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
      const res = await request(app).get(url).set('Authorization', auth);
      seen.push(...res.body.items.map((p: { id: string }) => p.id));
      if (!res.body.next_cursor) break;
      cursor = res.body.next_cursor;
    }
    const pg = seen.filter((id) => id.startsWith('prd_pg_'));
    expect(new Set(pg).size).toBe(5);
    expect(pg.length).toBe(5);
  });

  it('categories list and unknown hub / product errors', async () => {
    const cats = await request(app).get('/api/v1/categories').set('Authorization', auth);
    expect(cats.status).toBe(200);
    expect(cats.body.items.length).toBeGreaterThanOrEqual(2);

    const badHub = await request(app).get('/api/v1/products?hub_id=hub_nope').set('Authorization', auth);
    expect(badHub.status).toBe(404);
    expect(badHub.body.error.code).toBe('HUB_NOT_FOUND');

    const detail = await request(app).get(`/api/v1/products/prd_ct_para?hub_id=${HUB}`).set('Authorization', auth);
    expect(detail.status).toBe(200);
    expect(detail.body.dimensions_mm).toBeDefined();
    expect(detail.body.max_qty_per_order).toBe(5);

    const missing = await request(app).get(`/api/v1/products/prd_nope?hub_id=${HUB}`).set('Authorization', auth);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('PRODUCT_NOT_FOUND');
  });
});
