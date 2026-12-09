// S1-BE-01 AC4: rebuild a fresh `skydrop_test` database and run all migrations
// once before the test run.
import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { ADMIN_DATABASE_URL, TEST_DATABASE_URL } from './testDbUrl';

const apiDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export default async function setup(): Promise<void> {
  const admin = new Client({ connectionString: ADMIN_DATABASE_URL });
  await admin.connect();
  await admin.query('DROP DATABASE IF EXISTS skydrop_test WITH (FORCE)');
  await admin.query('CREATE DATABASE skydrop_test');
  await admin.end();

  execSync('npx prisma migrate deploy', {
    cwd: apiDir,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL, DIRECT_DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'inherit',
  });
}
