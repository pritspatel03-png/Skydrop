import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import Stripe from 'stripe';
import request from 'supertest';

import { prisma } from '../src/lib/prisma.js';

// The webhook secret is set in setup for this suite via process.env below.
const SECRET = 'whsec_test_s5be02';
process.env.STRIPE_WEBHOOK_SECRET = SECRET;
process.env.STRIPE_SECRET_KEY = 'sk_test_dummy';

const { createApp } = await import('../src/app.js');
const app = createApp();
const FX = `${process.cwd()}/test/fixtures/stripe`;
const read = (f: string) => readFileSync(`${FX}/${f}`, 'utf8');
const sign = (raw: string) => Stripe.webhooks.generateTestHeaderString({ payload: raw, secret: SECRET });
const post = (raw: string, sig: string) =>
  request(app).post('/api/v1/webhooks/stripe').set('Stripe-Signature', sig)
    .set('Content-Type', 'application/json').send(raw);

const HUB = 'hub_pay';
const DP = 'dp_pay';

async function seedWorld() {
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","autoAccept","updatedAt")
     VALUES ('${HUB}','Pay Hub','a',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'00:00','23:59',false,now())
     ON CONFLICT (id) DO NOTHING`);
  await prisma.$executeRawUnsafe(
    `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
     VALUES ('${DP}','Pay Drop','society_gate',ST_GeogFromText('SRID=4326;POINT(72.585 23.034)'),'${HUB}',true,6,true,'00:00-23:59',true,now())
     ON CONFLICT (id) DO NOTHING`);
}

async function seedOrder(id: string) {
  const user = await prisma.user.upsert({ where: { phone: '+919999900077' }, create: { id: 'usr_pay', phone: '+919999900077', role: 'customer' }, update: {} });
  await prisma.order.upsert({
    where: { id },
    create: { id, userId: user.id, hubId: HUB, dropPointId: DP, status: 'placed',
      subtotalPaise: 13300, deliveryFeePaise: 0, priorityFeePaise: 0, totalPaise: 13300, totalWeightG: 100,
      paymentMethod: 'card', paymentStatus: 'pending', otpHash: 'x' },
    update: { status: 'placed', paymentStatus: 'pending' },
  });
}

beforeAll(async () => {
  await seedWorld();
  await seedOrder('ord_test_0001');
  await seedOrder('ord_test_0002');
  await prisma.payment.deleteMany({ where: { orderId: { in: ['ord_test_0001', 'ord_test_0002', 'ord_test_0003'] } } });
});

afterAll(async () => {
  await prisma.dropPoint.update({ where: { id: DP }, data: { isActive: false } });
  await prisma.$disconnect();
});

describe('S5-BE-02 Stripe webhook', () => {
  it('AC1: 4242 success marks the order paid (and sends to hub)', async () => {
    const raw = read('payment_intent.succeeded.json');
    const res = await post(raw, sign(raw));
    expect(res.status).toBe(200);
    expect(res.body.received).toBe(true);
    const o = await prisma.order.findUnique({ where: { id: 'ord_test_0001' } });
    expect(o?.paymentStatus).toBe('paid');
    expect(o?.status).toBe('paid');
  });

  it('AC2: decline leaves the order unpaid and placed', async () => {
    const raw = read('payment_intent.payment_failed.json');
    const res = await post(raw, sign(raw));
    expect(res.status).toBe(200);
    const o = await prisma.order.findUnique({ where: { id: 'ord_test_0002' } });
    expect(o?.paymentStatus).toBe('failed');
    expect(o?.status).toBe('placed');
  });

  it('does not regress a paid order on late decline', async () => {
    const raw = read('payment_intent.payment_failed.json').replace('ord_test_0002', 'ord_test_0001').replace('evt_', 'evt_late_');
    expect((await post(raw, sign(raw))).status).toBe(200);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: 'ord_test_0001' } })).paymentStatus).toBe('paid');
  });

  it('expires declined orders once even when sweeps overlap', async () => {
    const { cancelStaleUnpaidOrders } = await import('../src/services/payments.js');
    await prisma.order.update({ where: { id: 'ord_test_0002' }, data: { createdAt: new Date(0) } });
    const counts = await Promise.all([cancelStaleUnpaidOrders(), cancelStaleUnpaidOrders()]);
    expect(counts[0]! + counts[1]!).toBe(1);
  });

  it('AC3: a wrong signature returns 400 SIGNATURE_INVALID', async () => {
    const bad = JSON.parse(read('bad_signature.json'));
    const res = await post(bad.raw_body, bad.bad_signature);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SIGNATURE_INVALID');
  });

  it('AC4: the same event twice changes nothing the second time', async () => {
    const raw = read('payment_intent.succeeded.duplicate.json'); // same event id as AC1
    const before = await prisma.payment.count({ where: { eventId: 'evt_test_succeeded_1' } });
    const res = await post(raw, sign(raw));
    expect(res.status).toBe(200);
    const after = await prisma.payment.count({ where: { eventId: 'evt_test_succeeded_1' } });
    expect(after).toBe(before); // no duplicate payment row
  });
});
