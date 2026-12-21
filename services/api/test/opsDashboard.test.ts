import { it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signAccess } from '../src/lib/jwt.js';

const app = createApp();
const auth =
  'Bearer ' + signAccess({ sub: 'usr_admin', role: 'admin', hub_id: null, is_pharmacist: false });
const url = '/api/v1/ops/settings/delivery-modes';

it('protects operational reports and returns scoped data', async () => {
  for (const path of [
    'ops/riders',
    'ops/dispatch/summary',
    'insights/stock-forecast',
    'ops/settings/delivery-modes',
  ]) {
    const endpoint = '/api/v1/' + path + '?hub_id=missing';
    await request(app).get(endpoint).expect(401);
    await request(app).get(endpoint).set('Authorization', auth).expect(200);
  }
});
it('persists delivery settings and rejects invalid values', async () => {
  const update = (enabled: boolean) =>
    request(app)
      .put(url)
      .set('Authorization', auth)
      .send({ drones_enabled: enabled, bike_batch_max: 3, walk_max_km: 1, replan_interval_s: 60 });
  try {
    await update(false).expect(200);
    expect((await request(app).get(url).set('Authorization', auth)).body.drones_enabled).toBe(
      false,
    );
    expect(
      (await request(app).put(url).set('Authorization', auth).send({})).status,
    ).toBeGreaterThanOrEqual(400);
  } finally {
    await update(true).expect(200);
  }
});
