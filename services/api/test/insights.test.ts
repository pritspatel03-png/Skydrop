import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { latLngToCell } from 'h3-js';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';

const token = (role: string) => signAccess({ sub: `usr_${role}`, role, hub_id: null, is_pharmacist: false });
const app = createApp();
const auth = (r = 'dispatcher') => ['Authorization', `Bearer ${token(r)}`] as const;
let n = 0;
const bust = (url: string) => `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}_${n++}`; // skip the 5-min cache

const CELL = latLngToCell(23.035, 72.562, 8);
const HUB = 'hub_insights_test';
const FROM = '2026-12-01T00:00:00.000Z';
const TO = '2026-12-02T00:00:00.000Z';
const DATE = '2026-12-01';

beforeAll(async () => {
  const staffing = {
    'city:ahmedabad': [
      { block_start: '2026-12-01T06:00:00+05:30', orders: 31, drones: 3, operators: 1 },
      { block_start: '2026-12-01T18:00:00+05:30', orders: 78, drones: 6, operators: 2 },
    ],
    [`hub:${HUB}`]: [{ block_start: '2026-12-01T18:00:00+05:30', orders: 20, drones: 2, operators: 1 }],
  };
  const demandMetrics = {
    model_version: 'lgbm_hourly_v1',
    eval: { mae: 1.07, mape: 48.2, baseline_mae: 1.2, baseline_mape: 50.1, eval_window: '2026-11-17..2026-12-01' },
    staffing,
  };
  const hotspotMetrics = { top_areas: [{ area: 'Navrangpura', orders: 412, share_pct: 6.1 }, { area: 'Satellite', orders: 300, share_pct: 4.4 }] };

  await prisma.$executeRawUnsafe(`INSERT INTO ml_runs (job,status,"startedAt","finishedAt",metrics) VALUES ('hotspots','done',now(),now(),'${JSON.stringify(hotspotMetrics)}'::jsonb)`);
  await prisma.$executeRawUnsafe(`INSERT INTO ml_runs (job,status,"startedAt","finishedAt",metrics) VALUES ('demand','done',now(),now(),'${JSON.stringify(demandMetrics)}'::jsonb)`);
  await prisma.$executeRawUnsafe(`INSERT INTO hotspot_cells ("h3Cell","periodFrom","periodTo",hour,orders,intensity,"generatedAt") VALUES ('${CELL}','2026-11-01','2026-11-30',NULL,57,0.86,now()),('${CELL}','2026-11-01','2026-11-30',19,30,0.9,now())`);
  await prisma.$executeRawUnsafe(`INSERT INTO hotspot_clusters (center,"radiusM",orders,"generatedAt") VALUES (ST_SetSRID(ST_MakePoint(72.56,23.03),4326)::geography,620,930,now())`);
  // 26 hourly city rows + a few hub rows across the window
  const rows: string[] = [];
  for (let h = 0; h < 26; h++) {
    const ts = new Date(Date.parse(FROM) + h * 3600_000).toISOString();
    rows.push(`('city'::"ForecastScope",NULL,'${ts}',${4 + (h % 6)},${2 + (h % 4)},${8 + (h % 6)},'lgbm_hourly_v1',now())`);
    rows.push(`('hub'::"ForecastScope",'${HUB}','${ts}',${1 + (h % 3)},0.5,${3 + (h % 3)},'lgbm_hourly_v1',now())`);
  }
  await prisma.$executeRawUnsafe(`INSERT INTO demand_forecast (scope,"hubId","tsHour",predicted,lower,upper,"modelVersion","generatedAt") VALUES ${rows.join(',')}`);
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM demand_forecast WHERE "modelVersion"='lgbm_hourly_v1'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hotspot_cells WHERE "h3Cell"='${CELL}'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hotspot_clusters WHERE orders=930`);
  await prisma.$executeRawUnsafe(`DELETE FROM ml_runs WHERE job IN ('hotspots','demand') AND status='done'`);
  await prisma.$disconnect();
});

describe('S3-BE-01 insights API', () => {
  it('hotspots returns the documented shape (AC1)', async () => {
    const res = await request(app).get(bust('/api/v1/insights/hotspots')).set(...auth());
    expect(res.status).toBe(200);
    expect(res.body.data_source).toBe('simulated');
    expect(res.body.resolution).toBe(8);
    const c = res.body.cells[0];
    expect(c).toMatchObject({ h3: CELL, orders: expect.any(Number), intensity: expect.any(Number) });
    expect(c.center).toMatchObject({ lat: expect.any(Number), lng: expect.any(Number) });
    expect(res.body.top_areas[0]).toMatchObject({ rank: 1, name: 'Navrangpura', share_pct: 6.1 });
    expect(res.body.clusters[0]).toMatchObject({ id: expect.any(Number), radius_m: 620, orders: 930 });
  });

  it('hotspots hour=19 returns only that hour slice', async () => {
    const res = await request(app).get(bust('/api/v1/insights/hotspots?hour=19')).set(...auth());
    expect(res.status).toBe(200);
    expect(res.body.cells.every((c: { orders: number }) => c.orders === 30)).toBe(true);
  });

  it('hotspots rejects a range over 180 days with 422 RANGE_TOO_LONG', async () => {
    const res = await request(app).get(bust('/api/v1/insights/hotspots?date_from=2025-01-01&date_to=2026-12-31')).set(...auth());
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('RANGE_TOO_LONG');
  });

  it('demand-forecast (city) returns series + metrics + heatmap (AC1)', async () => {
    const res = await request(app).get(bust(`/api/v1/insights/demand-forecast?scope=city&from=${FROM}&to=${TO}`)).set(...auth());
    expect(res.status).toBe(200);
    expect(res.body.model).toBe('lgbm_hourly_v1');
    expect(res.body.metrics).toMatchObject({ mae: 1.07, baseline_mae: 1.2 });
    const s = res.body.series[0];
    expect(s).toMatchObject({ ts: expect.any(String), predicted: expect.any(Number), lower: expect.any(Number), upper: expect.any(Number) });
    expect(s).toHaveProperty('actual');
    expect(res.body.heatmap.rows).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(res.body.heatmap.values.length).toBe(7);
    expect(res.body.heatmap.values[0].length).toBe(24);
  });

  it('demand-forecast scope=hub without hub_id -> 422 HUB_ID_REQUIRED', async () => {
    const res = await request(app).get(bust('/api/v1/insights/demand-forecast?scope=hub')).set(...auth());
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('HUB_ID_REQUIRED');
  });

  it('demand-forecast with no matching forecast -> 404 NO_FORECAST_YET, not 500 (AC2)', async () => {
    const res = await request(app).get(bust(`/api/v1/insights/demand-forecast?scope=hub&hub_id=hub_none&from=${FROM}&to=${TO}`)).set(...auth());
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NO_FORECAST_YET');
  });

  it('staffing returns 4-hour blocks (AC1)', async () => {
    const res = await request(app).get(bust(`/api/v1/insights/staffing?date=${DATE}`)).set(...auth());
    expect(res.status).toBe(200);
    expect(res.body.date).toBe(DATE);
    expect(res.body.blocks).toHaveLength(2);
    expect(res.body.blocks[0]).toMatchObject({
      from: '06:00', to: '10:00', forecast_orders: 31, suggested_drones: 3, suggested_operators: 1,
    });
  });

  it('a customer cannot read insights (403)', async () => {
    const res = await request(app).get(bust('/api/v1/insights/hotspots')).set(...auth('customer'));
    expect(res.status).toBe(403);
  });
});
