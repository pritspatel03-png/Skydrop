import { dbOk } from '../lib/prisma.js';
import { redisOk } from '../lib/redis.js';
import { mlClient } from '../lib/mlClient.js';
import { version } from '../lib/version.js';

export interface HealthReport {
  status: 'ok' | 'degraded';
  version: string;
  db: 'ok' | 'error';
  redis: 'ok' | 'error';
  ml: 'ok' | 'error';
  time: string;
}

export async function getHealth(): Promise<HealthReport> {
  const [db, redis, ml] = await Promise.all([dbOk(), redisOk(), mlClient.healthy()]);
  // Degraded (503) when the database is down; redis/ml are reported but not fatal.
  return {
    status: db ? 'ok' : 'degraded',
    version,
    db: db ? 'ok' : 'error',
    redis: redis ? 'ok' : 'error',
    ml: ml ? 'ok' : 'error',
    time: new Date().toISOString(),
  };
}
