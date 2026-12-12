import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import { WebSocket } from 'ws';
import { createApp } from '../src/app.js';
import { attachWebSocket } from '../src/lib/ws.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { createOrder } from '../src/services/orders.js';
import { cancelOrder } from '../src/services/orderOps.js';
import { setDispatchDriver } from '../src/services/dispatch.js';
import type { AuthUser } from '../src/middleware/auth.js';

const USER = 'usr_ws_c';
const HUB = 'hub_ws';
const DP = 'dp_ws';
const PRD = 'prd_ws';

let server: http.Server;
let port: number;

const staffToken = () => signAccess({ sub: 'usr_ws_staff', role: 'hub_staff', hub_id: HUB, is_pharmacist: false });

beforeAll(async () => {
  setDispatchDriver({ async startFlight() {}, async command() {} });
  await prisma.user.create({ data: { id: USER, phone: '+919999900071', role: 'customer', language: 'en' } });
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","autoAccept","updatedAt")
     VALUES ('${HUB}','WS Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'00:00','23:59',false,now())`);
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('${DP}','WS Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',true,6,true,'00:00-23:59',true,now())`);
  await prisma.category.create({ data: { id: 'cat_ws', nameEn: 'C', nameGu: '', nameHi: '', sort: 9 } });
  await prisma.product.create({ data: { id: PRD, sku: 'WS', nameEn: 'Item', nameGu: '', nameHi: 'Item', categoryId: 'cat_ws', weightG: 40, pricePaise: 3200, mrpPaise: 3300, lengthMm: 50, widthMm: 50, heightMm: 30 } });
  await prisma.inventory.create({ data: { hubId: HUB, productId: PRD, quantity: 50, reserved: 0 } });

  server = http.createServer(createApp());
  attachWebSocket(server);
  await new Promise<void>((r) => server.listen(0, r));
  port = (server.address() as { port: number }).port;
});

afterAll(async () => {
  for (const sql of [
    `DELETE FROM order_events WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`,
    `DELETE FROM order_items WHERE "orderId" IN (SELECT id FROM orders WHERE "userId"='${USER}')`,
    `DELETE FROM inventory_movements WHERE "hubId"='${HUB}'`,
    `DELETE FROM orders WHERE "userId"='${USER}'`,
    `DELETE FROM inventory WHERE "hubId"='${HUB}'`,
    `DELETE FROM drop_points WHERE "hubId"='${HUB}'`,
    `DELETE FROM products WHERE "categoryId"='cat_ws'`,
    `DELETE FROM categories WHERE id='cat_ws'`,
    `DELETE FROM hubs WHERE id='${HUB}'`,
  ]) await prisma.$executeRawUnsafe(sql);
  await prisma.user.deleteMany({ where: { id: USER } });
  await new Promise<void>((r) => server.close(() => r()));
  await prisma.$disconnect();
});

// Open a socket, subscribe to hub:{HUB}, and resolve the first hub_order message.
function hubSocket(): Promise<{ next: (ms: number) => Promise<Record<string, unknown>>; close: () => void }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/api/v1/ws?token=${staffToken()}`);
    const queue: Record<string, unknown>[] = [];
    let waiter: ((m: Record<string, unknown>) => void) | null = null;
    ws.on('message', (raw) => {
      const m = JSON.parse(raw.toString());
      if (m.type === 'hub_order') {
        if (waiter) { waiter(m); waiter = null; } else queue.push(m);
      }
    });
    ws.on('error', reject);
    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'subscribe', channel: `hub:${HUB}` }));
      // Give the subscribe a tick to register before resolving.
      setTimeout(() => resolve({
        next: (ms) => new Promise((res, rej) => {
          if (queue.length) return res(queue.shift()!);
          waiter = res;
          setTimeout(() => rej(new Error('timeout waiting for hub_order')), ms);
        }),
        close: () => ws.close(),
      }), 50);
    });
  });
}

async function placePaid(key: string): Promise<string> {
  const { body } = await createOrder(USER, key,
    { drop_point_id: DP, items: [{ product_id: PRD, qty: 1 }], priority: false, payment_method: 'demo' }, 'en');
  return body.id; // demo payment -> paid -> onOrderPaid -> publishes hub_order 'new'
}

describe('S3-BE-03 hub websocket events', () => {
  it('AC1: a new paid order reaches a subscribed hub socket in under 1 s', async () => {
    const sock = await hubSocket();
    const t0 = Date.now();
    const id = await placePaid('ws-new');
    const msg = await sock.next(1000);
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(msg.event).toBe('new');
    expect((msg.order as { id: string }).id).toBe(id);
    sock.close();
  });

  it('AC2: a cancelled order is announced live on the hub channel', async () => {
    const sock = await hubSocket();
    const id = await placePaid('ws-cancel');
    await sock.next(1000); // the 'new' event
    const staff: AuthUser = { id: USER, role: 'customer', hubId: null, isPharmacist: false };
    await cancelOrder(staff, id, 'changed_mind');
    const msg = await sock.next(1000);
    expect(msg.event).toBe('cancelled');
    expect((msg.order as { id: string }).id).toBe(id);
    sock.close();
  });

  it('rejects an unauthorized channel with FORBIDDEN_CHANNEL', async () => {
    const otherToken = signAccess({ sub: 'usr_ws_other', role: 'hub_staff', hub_id: 'hub_other', is_pharmacist: false });
    const ws = new WebSocket(`ws://127.0.0.1:${port}/api/v1/ws?token=${otherToken}`);
    const err = await new Promise<Record<string, unknown>>((resolve, reject) => {
      ws.on('open', () => ws.send(JSON.stringify({ type: 'subscribe', channel: `hub:${HUB}` })));
      ws.on('message', (raw) => { const m = JSON.parse(raw.toString()); if (m.type === 'error') resolve(m); });
      ws.on('error', reject);
      setTimeout(() => reject(new Error('no error received')), 1000);
    });
    expect(err.code).toBe('FORBIDDEN_CHANNEL');
    ws.close();
  });
});
