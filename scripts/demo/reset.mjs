import { config } from 'dotenv';
import { spawnSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';

config();
const url = new URL(process.env.DATABASE_URL);
if (!['localhost','127.0.0.1','[::1]'].includes(url.hostname) ||
    !['postgresql:', 'postgres:'].includes(url.protocol) || process.env.NODE_ENV === 'production') {
  throw new Error('Demo reset requires local development PostgreSQL');
}
for (const name of ['orders','order_items','order_leg_times']) {
  if (!existsSync('data/processed/'+name+'.csv')) throw new Error('Missing synthetic dataset: '+name);
}
url.search = '';
url.pathname = '/postgres';
const admin = new PrismaClient({ datasourceUrl: url.href });
try {
  const [db] = await admin.$queryRaw`SELECT 1 FROM pg_database WHERE datname='skydrop_demo'`;
  if (!db) await admin.$executeRawUnsafe('CREATE DATABASE skydrop_demo');
} finally {
  await admin.$disconnect();
}
url.pathname = '/skydrop_demo';
const env = { ...process.env, DATABASE_URL: url.href, DIRECT_DATABASE_URL: url.href };
for (const args of [
  ['exec','-w','services/api','--','prisma','migrate','deploy'],
  ['run','seed','-w','services/api','--','--demo-reset'],
]) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath,...args], { env, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('Demo prepared in skydrop_demo. Existing application connections have not been changed.');
