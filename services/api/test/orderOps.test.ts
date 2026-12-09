import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/lib/prisma.js';
import { createOrder } from '../src/services/orders.js';
import { getOrder, myOrders, orderTimeline, cancelOrder } from '../src/services/orderOps.js';
import type { AuthUser } from '../src/middleware/auth.js';

const USER = 'usr_oo';
const OTHER = 'usr_oo_other';
const HUB = 'hub_oo';
const me: AuthUser = { id: USER, role: 'customer', hubId: null, isPharmacist: false };
const other: AuthUser = { id: OTHER, role: 'customer', hubId: null, isPharmacist: false };

async function placeOrder(key: string) {
  const { body } = await createOrder(
    USER, key,
    { drop_point_id: 'dp_oo', items: [{ product_id: 'prd_oo', qty: 2 }], priority: false, payment_method: 'card' },
    'en',
  );
  return body.id;
}

beforeAll(async () => {
  await prisma.user.createMany({ data: [
    { id: USER, phone: '+919999900077', role: 'customer', language: 'en' },
    { id: OTHER, phone: '+919999900078', role: 'customer', language: 'en' },
  ] });
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
     VALUES ('${HUB}','Ops Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'08:00','22:00',now())`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('dp_oo','OO Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',true,6,true,'07:00-22:00',true,now())`,
  );
  await prisma.category.create({ data: { id: 'cat_oo', nameEn: 'C', nameGu: '', nameHi: '', sort: 7 } });
  await prisma.product.create({ data: { id: 'prd_oo', sku: 'OO', nameEn: 'OO Item', nameGu: '', nameHi: 'OO Item', categoryId: 'cat_oo', weightG: 40, pricePaise: 3200, mrpPaise: 3300, lengthMm: 50, widthMm: 50, heightMm: 30 } });
  await prisma.inventory.create({ data: { hubId: HUB, productId: 'prd_oo', quantity: 50, reserved: 0 } });
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory_movements WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM orders WHERE "userId"='${USER}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM products WHERE "categoryId"='cat_oo'`);
  await prisma.$executeRawUnsafe(`DELETE FROM categories WHERE id='cat_oo'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drop_points WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='${HUB}'`);
  await prisma.user.deleteMany({ where: { id: { in: [USER, OTHER] } } });
  await prisma.$disconnect();
});

describe('S2-BE-01 order views + cancel', () => {
  it('getOrder returns status_label and timeline; 403 for another customer (AC3)', async () => {
    const id = await placeOrder('oo-1');
    const o = await getOrder(me, id, 'en');
    expect(o.status).toBe('placed');
    expect(o.status_label).toBe('Order placed');
    expect(o.timeline.some((e) => e.status === 'placed')).toBe(true);
    expect(o.flight).toBeNull();
    await expect(getOrder(other, id, 'en')).rejects.toMatchObject({ code: 'NOT_YOUR_ORDER' });
  });

  it('my orders list is newest first (AC4)', async () => {
    await placeOrder('oo-2');
    await placeOrder('oo-3');
    const list = await myOrders(USER, 20);
    const times = list.items.map((i) => i.created_at);
    expect([...times]).toEqual([...times].sort().reverse());
    expect(list.items[0].items_count).toBe(1);
  });

  it('cancel in a cancellable status releases reserved stock (AC1)', async () => {
    const before = (await prisma.inventory.findUnique({ where: { hubId_productId: { hubId: HUB, productId: 'prd_oo' } } }))!.reserved;
    const id = await placeOrder('oo-cancel');
    const mid = (await prisma.inventory.findUnique({ where: { hubId_productId: { hubId: HUB, productId: 'prd_oo' } } }))!.reserved;
    expect(mid).toBe(before + 2);
    const res = await cancelOrder(me, id, 'changed_mind');
    expect(res).toMatchObject({ status: 'cancelled', refund: { status: 'not_needed' } });
    const after = (await prisma.inventory.findUnique({ where: { hubId_productId: { hubId: HUB, productId: 'prd_oo' } } }))!.reserved;
    expect(after).toBe(before);
    const tl = await orderTimeline(me, id);
    expect(tl.items.some((e) => e.status === 'cancelled')).toBe(true);
  });

  it('cancel after loading (in_flight) returns 409 (AC2)', async () => {
    const id = await placeOrder('oo-inflight');
    await prisma.order.update({ where: { id }, data: { status: 'in_flight' } });
    await expect(cancelOrder(me, id, 'too_slow')).rejects.toMatchObject({ code: 'CANNOT_CANCEL_AFTER_LOADING' });
  });
});
