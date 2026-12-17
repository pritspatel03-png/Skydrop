// Run from services/api with tsx after building the dashboard. Uses a fresh disposable local database.
import { randomBytes } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { Client } from 'pg';
import { chromium } from 'playwright';
import request from 'supertest';
import Stripe from 'stripe';
import express from 'express';
import { ADMIN_DATABASE_URL } from './testDbUrl.js';
import './setup.js';

const db = new URL(ADMIN_DATABASE_URL);
assert(['localhost', '127.0.0.1'].includes(db.hostname));
const name = 'skydrop_qa_' + randomBytes(8).toString('hex');
const admin = new Client({ connectionString: ADMIN_DATABASE_URL });
await admin.connect();
await admin.query('CREATE DATABASE ' + name);
db.pathname = '/' + name;
const port = 18735;
const secret = 'whsec_local_fixture';
Object.assign(process.env, {
  DATABASE_URL: db.href,
  DIRECT_DATABASE_URL: db.href,
  ML_SERVICE_URL: 'http://127.0.0.1:' + port,
  STRIPE_SECRET_KEY: 'sk_test_fixture',
  STRIPE_WEBHOOK_SECRET: secret,
  STRIPE_CURRENCY: 'inr',
  DISPATCH_ACCEPT_S: '120',
});
const output = resolve('../../docs/qa/sprint5');
mkdirSync(output, { recursive: true });
const ml = spawn(
  resolve(
    process.platform === 'win32' ? '../../.venv/Scripts/python.exe' : '../../.venv/bin/python',
  ),
  ['-m', 'uvicorn', 'app.main:app', '--port', String(port)],
  { cwd: resolve('../ml'), windowsHide: true, stdio: 'inherit' },
);
try {
  execFileSync(process.execPath, [requirePath('prisma/build/index.js'), 'migrate', 'deploy'], {
    stdio: 'inherit',
  });
  execFileSync(
    process.execPath,
    [requirePath('tsx/dist/cli.mjs'), 'prisma/seed.ts', '--static', '--staging'],
    {
      env: { ...process.env, CONFIRM_STAGING_SEED: db.hostname + db.pathname },
      stdio: 'inherit',
    },
  );
  const { createApp } = await import('../src/app.js');
  const { prisma } = await import('../src/lib/prisma.js');
  const { signAccess } = await import('../src/lib/jwt.js');
  const { removeFile } = await import('../src/services/rxStorage.js');
  const app = createApp();
  const hub = 'hub_navrangpura';
  await prisma.user.createMany({
    data: [
      { id: 'usr_customer', phone: '+919999900001', name: 'Demo Customer', role: 'customer' },
      {
        id: 'usr_hubstaff',
        phone: '+919999900010',
        name: 'Navrangpura Staff',
        role: 'hub_staff',
        hubId: hub,
        isPharmacist: true,
      },
      { id: 'usr_dispatcher', phone: '+919999900020', name: 'Demo Dispatcher', role: 'dispatcher' },
    ],
  });
  const token = (sub: string, role: string) =>
    'Bearer ' +
    signAccess({
      sub,
      role,
      hub_id: role === 'hub_staff' ? hub : null,
      is_pharmacist: role === 'hub_staff',
    });
  const customer = token('usr_customer', 'customer');
  const pharmacist = token('usr_hubstaff', 'hub_staff');
  const dispatcher = token('usr_dispatcher', 'dispatcher');
  const upload = await request(app)
    .post('/api/v1/uploads/prescriptions')
    .set('Authorization', customer)
    .field('hub_id', hub)
    .attach('file', '../../data/prescriptions/images/rx_000001.jpg')
    .expect(201);
  const id = upload.body.file_id;
  try {
    for (let i = 0; i < 90; i++) {
      if (
        (await prisma.prescription.findUniqueOrThrow({ where: { id } })).status === 'pending_review'
      )
        break;
      await delay(250);
    }
    const url = '/api/v1/hub/prescriptions/' + id;
    const detail = (await request(app).get(url).set('Authorization', pharmacist).expect(200)).body;
    assert(detail.parse.items.length > 0, 'OCR did not return medicines');
    const product = detail.products.find((p: { id: string }) => p.id === 'prd_SKD0041');
    assert(product?.alternatives.some((p: { id: string }) => p.id === 'prd_JA0258'));
    await request(app)
      .post(url + '/review')
      .set('Authorization', pharmacist)
      .send({
        decision: 'approved',
        pharmacist_reg_no: 'SYNTHETIC',
        items: [
          {
            line_no: 1,
            product_id: product.id,
            qty: 1,
            generic_offered: true,
            generic_product_id: 'prd_JA0258',
          },
        ],
      })
      .expect(200);
    const rx = (
      await request(app)
        .get('/api/v1/prescriptions/' + id)
        .set('Authorization', customer)
        .expect(200)
    ).body;
    await request(app)
      .post('/api/v1/prescriptions/' + id + '/consent')
      .set('Authorization', customer)
      .send({ item_id: rx.items[0].id, accepted: true })
      .expect(200);
    const order = (
      await request(app)
        .post('/api/v1/orders')
        .set('Authorization', customer)
        .set('Idempotency-Key', 'sprint5')
        .send({
          payment_method: 'card',
          drop_point_id: 'dp_004',
          prescription_file_id: id,
          items: [{ product_id: 'prd_JA0258', qty: 1 }],
        })
        .expect(201)
    ).body;
    for (const outcome of ['payment_failed', 'succeeded']) {
      const amount = order.totals.total_paise;
      const payload = JSON.stringify({
        id: 'evt_' + outcome,
        type: 'payment_intent.' + outcome,
        data: {
          object: {
            object: 'payment_intent',
            id: 'pi_fixture',
            currency: 'inr',
            amount,
            amount_received: amount,
            metadata: { order_id: order.id },
          },
        },
      });
      await request(app)
        .post('/api/v1/webhooks/stripe')
        .set('Content-Type', 'application/json')
        .set('Stripe-Signature', Stripe.webhooks.generateTestHeaderString({ payload, secret }))
        .send(payload)
        .expect(200);
      assert.equal(
        (await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).paymentStatus,
        outcome === 'succeeded' ? 'paid' : 'failed',
      );
    }
    console.log(
      'PASS upload, OCR, review, generic consent, order, signed decline and success fixtures',
    );
  } finally {
    await removeFile(id);
  }
  await prisma.weatherObservation.create({
    data: {
      observedAt: new Date(),
      tempC: 28,
      windMps: 3,
      gustMps: 5,
      rainMmH: 0,
      visibilityKm: 8,
      source: 'simulated',
    },
  });
  const web = express();
  web.use('/api', (req, _res, next) => {
    req.headers.authorization = dispatcher;
    next();
  });
  web.use('/api', (req, res, next) => {
    req.url = '/api' + req.url;
    app(req, res, next);
  });
  web.use(express.static('../../apps/dashboard/dist'));
  web.get('*', (_req, res) => res.sendFile(resolve('../../apps/dashboard/dist/index.html')));
  const server = web.listen(18736, '127.0.0.1');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: resolve('../../graphify-out'), size: { width: 1440, height: 900 } },
    });
    page.setDefaultTimeout(10000);
    await page.addInitScript(() => sessionStorage.setItem('skydrop_refresh', 'qa'));
    await page.route('**/api/v1/**', async (route) => {
      const target = new URL(route.request().url());
      const response = await route.fetch({
        url: 'http://127.0.0.1:18736' + target.pathname + target.search,
      });
      await route.fulfill({
        response,
        headers: { ...response.headers(), 'access-control-allow-origin': '*' },
      });
    });
    await page.goto('http://127.0.0.1:18736/fleet');
    await page.getByTitle('Hub filter').selectOption(hub);
    await page.getByPlaceholder('Hold reason').fill('Rooftop maintenance');
    await page.getByText('Hold ' + hub, { exact: true }).click();
    await page.getByText('Release', { exact: true }).waitFor();
    await delay(1200);
    await page.screenshot({ path: output + '/fleet.png' });
    await page.getByText('Release', { exact: true }).click();
    await page.getByText('Enable citywide kite mode').click();
    await page.getByText('Disable citywide kite mode').waitFor();
    const status = await request(app)
      .get('/api/v1/safety/status')
      .set('Authorization', customer)
      .expect(200);
    assert.equal(status.body.flying_allowed, false);
    await delay(1200);
    await page.getByText('Disable citywide kite mode').click();
    await page.getByText('Enable citywide kite mode').waitFor();
    await page.getByTitle('Hub filter').selectOption('');
    await page.getByRole('link', { name: 'ETA', exact: true }).click();
    await page.getByText('Average error', { exact: true }).waitFor();
    await page.getByLabel('Delivery mode').selectOption('bike');
    await delay(2000);
    await page.screenshot({ path: output + '/accuracy.png' });
    const video = page.video()!;
    await page.close();
    await video.saveAs(output + '/safety-eta.webm');
    console.log('PASS dashboard manual hold, kite mode, public status and rider accuracy');
  } finally {
    await browser.close();
    server.close();
  }
  await prisma.$disconnect();
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  ml.kill();
  await admin.query('DROP DATABASE ' + name + ' WITH (FORCE)');
  await admin.end();
  process.exit(process.exitCode ?? 0);
}
function requirePath(path: string) {
  return resolve('../../node_modules', path);
}
