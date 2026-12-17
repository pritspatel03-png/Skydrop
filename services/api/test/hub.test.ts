import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signAccess } from '../src/lib/jwt.js';
import { controlOrder, commandDrone, toggleKite } from '../src/services/controls.js';
import { etaAccuracy } from '../src/services/eta.js';
import { removeFile } from '../src/services/rxStorage.js';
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

describe('Sprint 5 dispatch and pharmacy', () => {
  it('holds and restores, audits and reassigns only planned flights', async () => {
    const id = await place('s5-ops');
    await acceptHubOrder(staff,id);
    await controlOrder(id,'hold',staff.id,'Inspection','');
    await expect(hubPickList(staff,id,'en')).resolves.toHaveProperty('order_id',id);
    expect((await controlOrder(id,'release',staff.id,'','')).status).toBe('accepted');
    await prisma.drone.update({ where: { id: 'drn_h1low' }, data: { batteryPct: 95 } });
    await controlOrder(id,'reassign',staff.id,'','drn_h1low');
    expect((await prisma.drone.findUniqueOrThrow({ where: { id: 'drn_h1' } })).status).toBe('idle');
    expect(await prisma.auditLog.count({ where: { entityId: id } })).toBe(3);
    await prisma.order.update({ where: { id }, data: { status: 'in_flight' } });
    await expect(controlOrder(id,'reassign',staff.id,'','drn_h1')).rejects.toMatchObject({ code: 'CANNOT_REASSIGN_IN_FLIGHT' });
    await expect(commandDrone('drn_h1','emergency_land',staff.id,'')).rejects.toMatchObject({ code: 'REASON_REQUIRED' });
  });

  it('kite mode blocks orders and clears', async () => {
    await toggleKite(true,staff.id);
    try { await expect(place('s5-kite')).rejects.toMatchObject({ code: 'SERVICE_ON_HOLD' }); }
    finally { await toggleKite(false,staff.id); }
  });

  it('filters held-out ETA results by date and mode', async () => {
    const all = await etaAccuracy('','','','bike');
    expect(all.count).toBeGreaterThan(0);
    expect(all.mae_min).toBeLessThan(all.baseline.mae_min!);
    const day = all.series[0].date;
    expect((await etaAccuracy(day,day,'','bike')).series).toHaveLength(1);
    expect((await etaAccuracy(day,day,'unknown','walk')).count).toBe(0);
  });

  it('rejects packing a Schedule H line with no prescription', async () => {
    const id = await place('s5-pack');
    await acceptHubOrder(staff,id);
    const med = await prisma.medicineMaster.create({ data: { productId: PRD, schedule: 'H' } });
    try {
      await expect(hubPickList(staff,id,'en')).rejects.toMatchObject({ code: 'PRESCRIPTION_REQUIRED' });
      await expect(packedHubOrder(staff,id,1420,[PRD])).rejects.toMatchObject({ code: 'PRESCRIPTION_REQUIRED' });
    } finally { await prisma.medicineMaster.delete({ where: { id: med.id } }); }
  });

  it('requires ownership, pharmacist approval and exact quantities, and expires signed links', async () => {
    const app = createApp();
    const customer = 'Bearer ' + signAccess({ sub: USER,role:'customer',hub_id:null,is_pharmacist:false });
    const staffToken = 'Bearer ' + signAccess({ sub: staff.id,role:'hub_staff',hub_id:HUB,is_pharmacist:false });
    const upload = await request(app).post('/api/v1/uploads/prescriptions').set('Authorization',customer)
      .field('hub_id',HUB).attach('file',Buffer.from('ffd8ffe00011','hex'),{ filename:'test.jpg', contentType:'image/jpeg' });
    expect(upload.status).toBe(201);
    const id = upload.body.file_id;
    const url = '/api/v1/hub/prescriptions/' + id;
    const med = await prisma.medicineMaster.create({ data: { productId: PRD, schedule: 'H', salt: 'Test', strength: '1', form: 'tablet' } });
    try {
      expect((await request(app).get(url).set('Authorization',staffToken)).status).toBe(403);
      const order = (userId: string,qty: number) => createOrder(userId,'s5-rx',{ drop_point_id: DP, priority:false, payment_method:'card',
        prescription_file_id:id,items:[{ product_id:PRD,qty }] },'en');
      await expect(order(staff.id,1)).rejects.toMatchObject({ status:403 });
      await expect(order(USER,1)).rejects.toMatchObject({ code:'PRESCRIPTION_NOT_APPROVED' });
      await prisma.user.update({ where: { id:staff.id }, data:{ isPharmacist:true } });
      await prisma.prescription.update({ where:{ id },data:{ status:'pending_review' } });
      const detail = await request(app).get(url).set('Authorization',staffToken);
      expect(detail.status).toBe(200);
      const signed = detail.body.image_url;
      expect((await request(app).get(signed)).status).toBe(200);
      expect((await request(app).get(signed.replace(/expires=\d+/, 'expires=1000000000000'))).status).toBe(403);
      const reviewed = await request(app).post(url+'/review').set('Authorization',staffToken)
        .send({ decision:'approved',pharmacist_reg_no:'TEST',items:[{ line_no:1,product_id:PRD,qty:1 }] });
      expect(reviewed.status).toBe(200);
      await expect(order(USER,2)).rejects.toMatchObject({ code:'PRESCRIPTION_MISMATCH' });
      expect((await order(USER,1)).status).toBe(201);
    } finally {
      await removeFile(id);
      await prisma.prescription.delete({ where:{ id } });
      await prisma.upload.delete({ where:{ id } });
      await prisma.medicineMaster.delete({ where:{ id:med.id } });
      await prisma.user.update({ where: { id:staff.id }, data:{ isPharmacist:false } });
    }
  },15000);
});
