import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma.js';
import { createOrder } from '../src/services/orders.js';
import { setDispatchDriver } from '../src/services/dispatch.js';
import {
  listHubOrders, acceptHubOrder, rejectHubOrder, hubPickList, packedHubOrder, loadedHubOrder,
} from '../src/services/hubOrders.js';
import type { AuthUser } from '../src/middleware/auth.js';
import type { FlightRequest } from '../src/lib/simClient.js';

const USER = 'usr_hub_c';
const HUB = 'hub_h1';
const HUB2 = 'hub_h2';
const DP = 'dp_h1';
const PRD = 'prd_h1';

const staff: AuthUser = { id: 'usr_staff1', role: 'hub_staff', hubId: HUB, isPharmacist: false };
const otherStaff: AuthUser = { id: 'usr_staff2', role: 'hub_staff', hubId: HUB2, isPharmacist: false };

const started: FlightRequest[] = [];

beforeAll(async () => {
  setDispatchDriver({ async startFlight(req) { started.push(req); }, async command() {} });

  await prisma.user.createMany({ data: [
    { id: USER, phone: '+919999900081', role: 'customer', language: 'en' },
    { id: staff.id, phone: '+919999900082', role: 'hub_staff', hubId: HUB, language: 'en' },
    { id: otherStaff.id, phone: '+919999900083', role: 'hub_staff', hubId: HUB2, language: 'en' },
  ]});
  for (const [id, lng, lat] of [[HUB, 72.56, 23.0375], [HUB2, 72.51, 23.03]] as const) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","autoAccept","updatedAt")
       VALUES ('${id}','${id}','a',ST_GeogFromText('SRID=4326;POINT(${lng} ${lat})'),'00:00','23:59',false,now())`);
  }
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('${DP}','H1 Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',true,6,true,'00:00-23:59',true,now())`);
  await prisma.category.create({ data: { id: 'cat_h1', nameEn: 'C', nameGu: '', nameHi: '', sort: 9 } });
  // weight 710 x qty 2 = 1420 g expected.
  await prisma.product.create({ data: { id: PRD, sku: 'H1', nameEn: 'Item', nameGu: '', nameHi: 'Item', categoryId: 'cat_h1', weightG: 710, pricePaise: 3200, mrpPaise: 3300, lengthMm: 50, widthMm: 50, heightMm: 30 } });
  await prisma.inventory.create({ data: { hubId: HUB, productId: PRD, quantity: 50, reserved: 0, shelf: 'A2-3' } });
});

afterAll(async () => {
  const cleanup = [
    `DELETE FROM telemetry WHERE "droneId" LIKE 'drn_h%'`,
    `DELETE FROM flights WHERE "droneId" LIKE 'drn_h%'`,
    `DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`,
    `DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`,
    `DELETE FROM inventory_movements WHERE "hubId" IN ('${HUB}','${HUB2}')`,
    `DELETE FROM orders WHERE "userId"='${USER}'`,
    `DELETE FROM drones WHERE "hubId" IN ('${HUB}','${HUB2}')`,
    `DELETE FROM holds WHERE "hubId" IN ('${HUB}','${HUB2}') OR scope='city'`,
    `DELETE FROM inventory WHERE "hubId" IN ('${HUB}','${HUB2}')`,
    `DELETE FROM drop_points WHERE "hubId"='${HUB}'`,
    `DELETE FROM products WHERE "categoryId"='cat_h1'`,
    `DELETE FROM categories WHERE id='cat_h1'`,
    `DELETE FROM hubs WHERE id IN ('${HUB}','${HUB2}')`,
  ];
  for (const sql of cleanup) await prisma.$executeRawUnsafe(sql);
  await prisma.user.deleteMany({ where: { id: { in: [USER, staff.id, otherStaff.id] } } });
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Fresh drones each test: one fully charged, one at 18%.
  await prisma.$executeRawUnsafe(`DELETE FROM flights WHERE "droneId" LIKE 'drn_h%'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drones WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(
    `INSERT INTO drones (id,name,"hubId",status,"batteryPct","maxPayloadG","rangeKm","cruiseSpeedMps",health,"updatedAt")
     VALUES ('drn_h1','Garud-1','${HUB}','idle',96,2500,12,15,'ok',now()),
            ('drn_h1low','Garud-low','${HUB}','idle',18,2500,12,15,'ok',now())`);
  await prisma.$executeRawUnsafe(`DELETE FROM holds WHERE scope='city' OR "hubId"='${HUB}'`);
});

async function place(key: string): Promise<string> {
  const { body } = await createOrder(
    USER, key,
    { drop_point_id: DP, items: [{ product_id: PRD, qty: 2 }], priority: false, payment_method: 'card' },
    'en');
  await prisma.order.update({ where: { id: body.id }, data: { status: 'paid', paymentStatus: 'paid' } });
  return body.id;
}

describe('S3-BE-02 hub order APIs', () => {
  it('AC1: full flow accept -> pick -> packed -> loaded takes off', async () => {
    started.length = 0;
    const id = await place('h-ac1');
    const acc = await acceptHubOrder(staff, id);
    expect(acc.status).toBe('accepted');
    expect(acc.assigned_drone?.id).toBe('drn_h1'); // highest battery
    const pl = await hubPickList(staff, id, 'en');
    expect(pl.expected_weight_g).toBe(1420);
    expect(pl.tolerance_g).toBe(50);
    expect(pl.box.qr_payload).toBe(`box:${id}`);
    const packed = await packedHubOrder(staff, id, 1438, [PRD]);
    expect(packed).toMatchObject({ status: 'ready', weight_check: 'pass' });
    const loaded = await loadedHubOrder(staff, id, 'drn_h1', `box:${id}`);
    expect(loaded.status).toBe('in_flight');
    expect(loaded.flight.route.type).toBe('LineString');
    expect(started.some((f) => f.drone_id === 'drn_h1')).toBe(true);
    const o = await prisma.order.findUniqueOrThrow({ where: { id } });
    expect(o.status).toBe('in_flight');
  });

  it('AC2: packed 1650 when 1420 expected -> 422 WEIGHT_MISMATCH', async () => {
    const id = await place('h-ac2');
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    await expect(packedHubOrder(staff, id, 1650, [PRD])).rejects.toMatchObject({
      status: 422, code: 'WEIGHT_MISMATCH',
      details: { expected_g: 1420, measured_g: 1650, tolerance_g: 50 },
    });
  });

  it('AC2b: packed without all items -> 422 ITEMS_NOT_PICKED', async () => {
    const id = await place('h-ac2b');
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    await expect(packedHubOrder(staff, id, 1420, [])).rejects.toMatchObject({
      status: 422, code: 'ITEMS_NOT_PICKED', details: { missing_product_ids: [PRD] },
    });
  });

  it('AC3: wrong box -> 422 BOX_QR_MISMATCH', async () => {
    const id = await place('h-ac3');
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    await packedHubOrder(staff, id, 1420, [PRD]);
    await expect(loadedHubOrder(staff, id, 'drn_h1', 'box:wrong')).rejects.toMatchObject({
      status: 422, code: 'BOX_QR_MISMATCH',
    });
  });

  it('AC4: other-hub staff get 403 WRONG_HUB on every order endpoint', async () => {
    const id = await place('h-ac4');
    await expect(acceptHubOrder(otherStaff, id)).rejects.toMatchObject({ status: 403, code: 'WRONG_HUB' });
    await expect(rejectHubOrder(otherStaff, id, 'other')).rejects.toMatchObject({ status: 403, code: 'WRONG_HUB' });
    await expect(hubPickList(otherStaff, id, 'en')).rejects.toMatchObject({ status: 403, code: 'WRONG_HUB' });
    await expect(packedHubOrder(otherStaff, id, 1420, [PRD])).rejects.toMatchObject({ status: 403, code: 'WRONG_HUB' });
    await expect(loadedHubOrder(otherStaff, id, 'drn_h1', `box:${id}`)).rejects.toMatchObject({ status: 403, code: 'WRONG_HUB' });
  });

  it('accept only works on paid orders (409 INVALID_STATUS)', async () => {
    const id = await place('h-inv');
    await acceptHubOrder(staff, id);
    await expect(acceptHubOrder(staff, id)).rejects.toMatchObject({ status: 409, code: 'INVALID_STATUS' });
  });

  it('accept with no free drone returns queue_reason but still accepts', async () => {
    await prisma.$executeRawUnsafe(`UPDATE drones SET status='maintenance' WHERE id='drn_h1'`);
    await prisma.$executeRawUnsafe(`UPDATE drones SET "batteryPct"=10 WHERE id='drn_h1low'`);
    const id = await place('h-queue');
    const acc = await acceptHubOrder(staff, id);
    expect(acc.status).toBe('accepted');
    expect(acc.assigned_drone).toBeNull();
    expect(acc.queue_reason).toBe('NO_DRONE_WITH_ENOUGH_BATTERY');
  });

  it('loaded with a low-battery/assigned-mismatch drone -> 409 DRONE_NOT_READY', async () => {
    const id = await place('h-ready');
    await acceptHubOrder(staff, id); // assigns drn_h1
    await hubPickList(staff, id, 'en');
    await packedHubOrder(staff, id, 1420, [PRD]);
    // Wrong drone (not the assigned one).
    await expect(loadedHubOrder(staff, id, 'drn_h1low', `box:${id}`)).rejects.toMatchObject({
      status: 409, code: 'DRONE_NOT_READY',
    });
    // Assigned drone, but its battery fell below the minimum.
    await prisma.$executeRawUnsafe(`UPDATE drones SET "batteryPct"=18 WHERE id='drn_h1'`);
    await expect(loadedHubOrder(staff, id, 'drn_h1', `box:${id}`)).rejects.toMatchObject({
      status: 409, code: 'DRONE_NOT_READY',
    });
  });

  it('loaded while on hold -> 503 SERVICE_ON_HOLD', async () => {
    const id = await place('h-hold');
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    await packedHubOrder(staff, id, 1420, [PRD]);
    await prisma.$executeRawUnsafe(
      `INSERT INTO holds (id,type,scope,reason,"startsAt",active,"createdAt")
       VALUES ('hld_test','manual','city','demo',now(),true,now())`);
    await expect(loadedHubOrder(staff, id, 'drn_h1', `box:${id}`)).rejects.toMatchObject({
      status: 503, code: 'SERVICE_ON_HOLD',
    });
  });

  it('reject releases stock and initiates refund', async () => {
    const id = await place('h-reject');
    await acceptHubOrder(staff, id);
    const before = await prisma.inventory.findUniqueOrThrow({ where: { hubId_productId: { hubId: HUB, productId: PRD } } });
    const res = await rejectHubOrder(staff, id, 'out_of_stock', 'damaged');
    expect(res).toMatchObject({ status: 'cancelled', refund: { status: 'initiated' } });
    const after = await prisma.inventory.findUniqueOrThrow({ where: { hubId_productId: { hubId: HUB, productId: PRD } } });
    expect(after.reserved).toBe(before.reserved - 2); // 2 units released
    const drone = await prisma.$queryRawUnsafe<{ status: string }[]>(`SELECT status FROM drones WHERE id='drn_h1'`);
    expect(drone[0].status).toBe('idle'); // assigned drone freed
  });

  it('list returns hub orders with counts and age', async () => {
    const id = await place('h-list');
    const res = await listHubOrders(staff, 'new');
    expect(res.items.some((o) => o.id === id)).toBe(true);
    expect(res.counts).toHaveProperty('new');
    expect(typeof res.items[0].age_min).toBe('number');
  });
});
