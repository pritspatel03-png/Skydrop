import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signAccess } from '../src/lib/jwt.js';

// Don't actually spawn Python in the test — just record the trigger.
vi.mock('../src/services/mlJobs.js', () => ({ runNightlyDetached: vi.fn() }));
import { runNightlyDetached } from '../src/services/mlJobs.js';

const token = (role: string) => signAccess({ sub: `usr_${role}`, role, hub_id: null, is_pharmacist: false });
const app = createApp();

describe('S3-ML-05 admin ML trigger', () => {
  it('admin can trigger the nightly job (202) and the jobs are passed through', async () => {
    const res = await request(app).post('/api/v1/ml/runs')
      .set('Authorization', `Bearer ${token('admin')}`).send({ jobs: ['demand'] });
    expect(res.status).toBe(202);
    expect(res.body).toEqual({ status: 'started', jobs: ['demand'] });
    expect(runNightlyDetached).toHaveBeenCalledWith(['demand']);
  });

  it('defaults to both jobs when none are given', async () => {
    const res = await request(app).post('/api/v1/ml/runs')
      .set('Authorization', `Bearer ${token('admin')}`).send({});
    expect(res.status).toBe(202);
    expect(res.body.jobs).toEqual(['hotspots', 'demand']);
  });

  it('a dispatcher cannot trigger it (admin only -> 403)', async () => {
    const res = await request(app).post('/api/v1/ml/runs')
      .set('Authorization', `Bearer ${token('dispatcher')}`).send({ jobs: ['demand'] });
    expect(res.status).toBe(403);
  });
});
