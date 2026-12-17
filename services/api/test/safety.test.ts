import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import {
  evaluate, recordAndEvaluate, isHoldActiveForHub, _internals, type Observation,
} from '../src/services/safety.js';

const app = createApp();
const dispatcher = `Bearer ${signAccess({ sub: 'usr_d', role: 'dispatcher', hub_id: null, is_pharmacist: false })}`;
const customer = `Bearer ${signAccess({ sub: 'usr_c', role: 'customer', hub_id: null, is_pharmacist: false })}`;
const HUB_A = 'hub_a';
const HUB_B = 'hub_b';
const WEATHER_DIR = `${process.cwd()}/../../data/raw/weather`;

function override(o: Record<string, number>) {
  mkdirSync(WEATHER_DIR, { recursive: true });
  writeFileSync(`${WEATHER_DIR}/override.json`, JSON.stringify(o));
}

async function setThreshold(gust: number) {
  await prisma.setting.upsert({
    where: { key: 'safety_thresholds' },
    create: { key: 'safety_thresholds', value: { gust_mps: gust } },
    update: { value: { gust_mps: gust } },
  });
}

beforeEach(async () => {
  await prisma.hold.deleteMany({});
  await prisma.weatherObservation.deleteMany({});
  rmSync(`${WEATHER_DIR}/override.json`, { force: true });
});

afterAll(async () => {
  rmSync(`${WEATHER_DIR}/override.json`, { force: true });
  await prisma.$disconnect();
});

describe('S5-BE-01 weather holds', () => {
  it('evaluate() flags each breached threshold (unit)', () => {
    const obs: Observation = { observed_at: new Date().toISOString(), temp_c: 46, wind_mps: 12,
      gust_mps: 20, rain_mm_h: 5, visibility_km: 0.5, source: 'test' };
    const codes = evaluate(obs, _internals.DEFAULT_THRESHOLDS).map((r) => r.code);
    expect(codes).toContain('WIND_GUST_HIGH');
    expect(codes).toContain('WIND_HIGH');
    expect(codes).toContain('RAIN_HIGH');
    expect(codes).toContain('TEMP_HIGH');
    expect(codes).toContain('VISIBILITY_LOW');
    expect(evaluate({ ...obs, temp_c: 30, wind_mps: 1, gust_mps: 1, rain_mm_h: 0, visibility_km: 10 },
      _internals.DEFAULT_THRESHOLDS)).toHaveLength(0);
  });

  it('AC1: a low threshold triggers a city hold within one cycle and blocks takeoffs', async () => {
    await setThreshold(0);
    override({ wind_gusts_ms: 18, wind_speed_ms: 8, precipitation_mm: 0 });
    await recordAndEvaluate();
    const holds = await prisma.hold.findMany({ where: { active: true, type: 'weather' } });
    expect(holds).toHaveLength(1);
    expect(holds[0].scope).toBe('city');
    expect(await isHoldActiveForHub(HUB_A)).toBe(true); // dispatch gate would block take-off
    const status = await request(app).get('/api/v1/safety/status').set('Authorization', dispatcher);
    expect(status.body.flying_allowed).toBe(false);
  });

  it('AC2: the hold clears automatically after 20 min below thresholds', async () => {
    await setThreshold(0);
    override({ wind_gusts_ms: 18 });
    await recordAndEvaluate(); // opens the hold
    // Conditions go calm and the last breach was >20 min ago.
    await setThreshold(13);
    override({ wind_gusts_ms: 2 });
    _internals.setLastBreach(Date.now() - 21 * 60 * 1000);
    await recordAndEvaluate();
    const active = await prisma.hold.findMany({ where: { active: true, type: 'weather' } });
    expect(active).toHaveLength(0);
  });

  it('AC3: a manual hub hold blocks only that hub', async () => {
    const res = await request(app).post('/api/v1/ops/holds').set('Authorization', dispatcher)
      .send({ scope: 'hub', hub_id: HUB_A, reason: 'Rooftop maintenance' });
    expect(res.status).toBe(201);
    expect(await isHoldActiveForHub(HUB_A)).toBe(true);
    expect(await isHoldActiveForHub(HUB_B)).toBe(false);
  });

  it('422 HUB_ID_REQUIRED when a hub hold has no hub_id', async () => {
    const res = await request(app).post('/api/v1/ops/holds').set('Authorization', dispatcher)
      .send({ scope: 'hub', reason: 'x' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('HUB_ID_REQUIRED');
  });

  it('409 WEATHER_HOLD_AUTO when deleting a weather hold', async () => {
    await setThreshold(0);
    override({ wind_gusts_ms: 18 });
    await recordAndEvaluate();
    const [h] = await prisma.hold.findMany({ where: { active: true, type: 'weather' } });
    const res = await request(app).delete(`/api/v1/ops/holds/${h.id}`).set('Authorization', dispatcher);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('WEATHER_HOLD_AUTO');
  });

  it('403 FORBIDDEN for a customer creating a hold', async () => {
    const res = await request(app).post('/api/v1/ops/holds').set('Authorization', customer)
      .send({ scope: 'city', reason: 'x' });
    expect(res.status).toBe(403);
  });
});
