/**
 * S3-BE-02 demo seed: fill Navrangpura Hub with orders in every state, matching
 * the S3x-03 reference screen (SYNTHETIC-DATA.md section 2). Run after `npm run seed`.
 *   npm run seed:hub-demo
 * Idempotent: clears the previous demo first. Also seeds one drone at 18% battery
 * (to show DRONE_NOT_READY). Use `npm run demo:hold -- on` for SERVICE_ON_HOLD.
 */
import { prisma } from '../src/lib/prisma.js';
import { createOrder } from '../src/services/orders.js';
import { setDispatchDriver } from '../src/services/dispatch.js';
import { acceptHubOrder, hubPickList, packedHubOrder, loadedHubOrder } from '../src/services/hubOrders.js';
import type { AuthUser } from '../src/middleware/auth.js';

const HUB = 'hub_navrangpura';
const DEMO_USER = 'usr_hub_demo';

async function main() {
  const hub = await prisma.hub.findUnique({ where: { id: HUB } });
  if (!hub) throw new Error(`${HUB} not found — run \`npm run seed\` first`);
  await prisma.hub.update({ where: { id: HUB }, data: { autoAccept: false } });

  const staff: AuthUser = { id: 'usr_demo_staff', role: 'hub_staff', hubId: HUB, isPharmacist: false };
  // Demo orders must not auto-fly; loaded uses a no-op sim driver here.
  setDispatchDriver({ async startFlight() {}, async command() {} });

  // Clean any prior demo run.
  await prisma.$executeRawUnsafe(`DELETE FROM flights WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${DEMO_USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${DEMO_USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${DEMO_USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM inventory_movements WHERE "refOrderId" IN (SELECT id FROM orders WHERE "userId"='${DEMO_USER}')`);
  await prisma.$executeRawUnsafe(`DELETE FROM orders WHERE "userId"='${DEMO_USER}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM drones WHERE id LIKE 'drn_demo_%'`);

  await prisma.user.upsert({
    where: { id: DEMO_USER },
    update: {}, create: { id: DEMO_USER, phone: '+919999900099', role: 'customer', language: 'en' },
  });

  // Fresh demo drones: 10 healthy (one per accepted/packing/ready/in_flight order)
  // + 1 at 18% battery (DRONE_NOT_READY demo).
  for (let i = 1; i <= 10; i++) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO drones (id,name,"hubId",status,"batteryPct","maxPayloadG","rangeKm","cruiseSpeedMps",health,"updatedAt")
       VALUES ('drn_demo_${i}','Garud-${i}','${HUB}','idle',${85 + i},2500,12,15,'ok',now())`);
  }
  await prisma.$executeRawUnsafe(
    `INSERT INTO drones (id,name,"hubId",status,"batteryPct","maxPayloadG","rangeKm","cruiseSpeedMps",health,"updatedAt")
     VALUES ('drn_demo_low','Garud-low','${HUB}','idle',18,2500,12,15,'ok',now())`);

  const drop = await prisma.dropPoint.findFirst({ where: { hubId: HUB } });
  const products = await prisma.inventory.findMany({ where: { hubId: HUB }, take: 3, include: { product: true } });
  if (!drop || products.length < 2) throw new Error('Need a drop point and stocked products at the hub');
  const items = (n: number) => products.slice(0, n).map((p) => ({ product_id: p.productId, qty: 1 }));
  const allIds = (n: number) => products.slice(0, n).map((p) => p.productId);

  let k = 0;
  const place = async (priority: boolean, n: number) => {
    const { body } = await createOrder(DEMO_USER, `demo-${k++}`, {
      drop_point_id: drop.id, items: items(n), priority, payment_method: 'demo',
    }, 'en');
    await prisma.order.update({ where: { id: body.id }, data: { status: 'paid', paymentStatus: 'paid' } });
    return body.id;
  };

  // 3 new (1 priority).
  await place(true, 2);
  await place(false, 3);
  await place(false, 1);
  // 2 accepted (waiting for drone — assigned at accept).
  for (let i = 0; i < 2; i++) await acceptHubOrder(staff, await place(false, 2));
  // 2 packing (pick list opened; one left half-ticked -> just opened, not packed).
  for (let i = 0; i < 2; i++) {
    const id = await place(false, 2);
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
  }
  // 2 ready (packed, drone assigned, waiting to load).
  for (let i = 0; i < 2; i++) {
    const id = await place(false, 2);
    await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    const exp = await weight(id);
    await packedHubOrder(staff, id, exp, allIds(2));
  }
  // 2 in flight (loaded onto their assigned drone).
  for (let i = 0; i < 2; i++) {
    const id = await place(false, 2);
    const acc = await acceptHubOrder(staff, id);
    await hubPickList(staff, id, 'en');
    await packedHubOrder(staff, id, await weight(id), allIds(2));
    await loadedHubOrder(staff, id, acc.assigned_drone!.id, `box:${id}`);
  }

  const counts = await prisma.order.groupBy({ by: ['status'], where: { userId: DEMO_USER }, _count: true });
  console.log('seed:hub-demo done for', HUB);
  console.log(counts.map((c) => `${c.status}:${c._count}`).join('  '));
  await prisma.$disconnect();
  process.exit(0); // publish() holds a redis handle open; exit explicitly.
}

async function weight(orderId: string): Promise<number> {
  const [row] = await prisma.$queryRawUnsafe<{ g: number }[]>(
    `SELECT COALESCE(SUM(p."weightG"*oi.qty),0)::int AS g FROM order_items oi JOIN products p ON p.id=oi."productId" WHERE oi."orderId"=$1`, orderId);
  return Number(row?.g ?? 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
