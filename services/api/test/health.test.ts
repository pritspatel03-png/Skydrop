import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// Mock the health dependencies so the test does not need a live DB/Redis/ML.
vi.mock('../src/lib/prisma.js', () => ({ dbOk: vi.fn() }));
vi.mock('../src/lib/redis.js', () => ({ redisOk: vi.fn() }));
vi.mock('../src/lib/mlClient.js', () => ({ mlClient: { healthy: vi.fn() } }));

const { dbOk } = await import('../src/lib/prisma.js');
const { redisOk } = await import('../src/lib/redis.js');
const { mlClient } = await import('../src/lib/mlClient.js');
const { createApp } = await import('../src/app.js');

const app = createApp();

describe('GET /api/v1/health', () => {
  beforeEach(() => {
    vi.mocked(dbOk).mockResolvedValue(true);
    vi.mocked(redisOk).mockResolvedValue(true);
    vi.mocked(mlClient.healthy).mockResolvedValue(true);
  });

  it('returns 200 and the health shape when all deps are up', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'ok', redis: 'ok', ml: 'ok' });
    expect(res.body.version).toBeTruthy();
    expect(res.body.time).toBeTruthy();
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('returns 503 degraded when the database is down', async () => {
    vi.mocked(dbOk).mockResolvedValue(false);
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', db: 'error' });
  });
});
