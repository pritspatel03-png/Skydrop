import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/lib/prisma.js';
import { createOrder } from '../src/services/orders.js';
import { onOrderPaid, setDispatchDriver, queueDepth } from '../src/services/dispatch.js';
import { handleTelemetry, _resetTelemetryState } from '../src/services/telemetry.js';
import { openLocker } from '../src/services/handoff.js';
import { collectionCode } from '../src/lib/handoffCode.js';
import type { FlightRequest } from '../src/lib/simClient.js';

const USER = 'usr_dp';
const HUB = 'hub_dp';
const DP = 'dp_dp';

// Fake simulator: flies each drone straight to "arrived" (lowering) so we can
// open the locker; landing is driven explicitly per flight in the test.
const started: FlightRequest[] = [];
function tele(req: FlightRequest, phase: string, at: { lat: number; lng: number }, speed: number) {
  return handleTelemetry({
    flight_id: req.flight_id, drone_id: req.drone_id, ts: new Date().toISOString(),
    lat: at.lat, lng: at.lng, alt_m: 55, heading_deg: 90, speed_mps: speed, battery_pct: 90, phase,
  });
}

beforeAll(async () => {
  _resetTelemetryState();
  setDispatchDriver({
    async startFlight(req) {
      started.push(req);
      await tele(req, 'cruise_out', req.start, 15);
      await tele(req, 'lowering', req.waypoints[0], 0); // -> order arrived
    },
    async command() {},
  });

  await prisma.user.create({ data: { id: USER, phone: '+919999900091', role: 'customer', language: 'en' } });
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","autoAccept","updatedAt")
     VALUES ('${HUB}','Dispatch Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'00:00','23:59',true,now())`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('${DP}','Dispatch Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',true,6,true,'00:00-23:59',true,now())`,
  );
  await prisma.category.create({ data: { id: 'cat_dp', nameEn: 'C', nameGu: '', nameHi: '', sort: 9 } });
  await prisma.product.create({ data: { id: 'prd_dp', sku: 'DP', nameEn: 'Item', nameGu: '', nameHi: 'Item', categoryId: 'cat_dp', weightG: 40, pricePaise: 3200, mrpPaise: 3300, lengthMm: 50, widthMm: 50, heightMm: 30 } });
  await prisma.inventory.create({ data: { hubId: HUB, productId: 'prd_dp', quantity: 50, reserved: 0 } });
  // Only two drones for three orders -> one must queue.
  for (const id of ['drn_dp1', 'drn_dp2']) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO drones (id,name,"hubId",status,"batteryPct","maxPayloadG","rangeKm","cruiseSpeedMps","updatedAt")
       VALUES ('${id}','${id}','${HUB}','idle',100,2500,12,15,now())`,
    );
  }
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM telemetry WHERE "droneId" IN ('drn_dp1','drn_dp2')`);
  await prisma.$executeRawUnsafe(`DELETE FROM flights WHERE "droneId" IN ('drn_dp1','drn_dp2')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory_movements WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM orders WHERE "userId"='${USER}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drones WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM products WHERE "categoryId"='cat_dp'`);
  await prisma.$executeRawUnsafe(`DELETE FROM categories WHERE id='cat_dp'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drop_points WHERE "hubId"='${HUB}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='${HUB}'`);
  await prisma.user.deleteMany({ where: { id: USER } });
  await prisma.$disconnect();
});

async function place(key: string) {
  const { body } = await createOrder(
    USER, key,
    { drop_point_id: DP, items: [{ product_id: 'prd_dp', qty: 1 }], priority: false, payment_method: 'card' },
    'en',
  );
  // Simulate the Stripe webhook marking it paid, then hand to dispatch.
  await prisma.order.update({ where: { id: body.id }, data: { status: 'paid', paymentStatus: 'paid' } });
  await onOrderPaid(body.id);
  return body.id;
}

describe('S2-BE-02/03/05 dispatch -> arrived -> delivered (QA-01 spine)', () => {
  it('flies two orders, queues the third, and delivers all three via the locker', async () => {
    const o1 = await place('dp-1');
    const o2 = await place('dp-2');
    const o3 = await place('dp-3');

    // Two drones -> o1,o2 in flight and arrived; o3 waiting on the queue.
    expect((await prisma.order.findUniqueOrThrow({ where: { id: o1 } })).status).toBe('arrived');
    expect((await prisma.order.findUniqueOrThrow({ where: { id: o2 } })).status).toBe('arrived');
    expect((await prisma.order.findUniqueOrThrow({ where: { id: o3 } })).status).toBe('ready');
    expect(queueDepth()).toBe(1);

    // Collect o1 and o2 at the drop-point locker.
    const r1 = await openLocker(DP, { otp: collectionCode(o1) });
    expect(r1).toMatchObject({ opened: true, order_status: 'delivered' });
    await openLocker(DP, { otp: collectionCode(o2) });

    // Drones land and recharge -> freed drones pull o3 off the queue and fly it.
    for (const f of started.slice(0, 2)) await tele(f, 'charging', f.start, 0);
    expect(queueDepth()).toBe(0);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: o3 } })).status).toBe('arrived');

    await openLocker(DP, { otp: collectionCode(o3) });

    const statuses = await Promise.all(
      [o1, o2, o3].map((id) => prisma.order.findUniqueOrThrow({ where: { id }, select: { status: true } })),
    );
    expect(statuses.map((s) => s.status)).toEqual(['delivered', 'delivered', 'delivered']);

    // Stock actually shipped (reserved and quantity both dropped by 3 total).
    const inv = await prisma.inventory.findUniqueOrThrow({ where: { hubId_productId: { hubId: HUB, productId: 'prd_dp' } } });
    expect(inv.reserved).toBe(0);
    expect(inv.quantity).toBe(47);
  });

  it('rejects a wrong locker code with attempts_left', async () => {
    // o1 already delivered; a fresh arrived order is needed, so place one more.
    const o = await place('dp-wrong');
    await expect(openLocker(DP, { otp: '0000' })).rejects.toMatchObject({ code: 'INVALID_OTP' });
    await openLocker(DP, { otp: collectionCode(o) }); // clean up to delivered
  });
});
