// Create a disposable database per Vitest run and apply all migrations.
import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { ADMIN_DATABASE_URL, TEST_DATABASE_URL, TEST_DB_NAME } from './testDbUrl';

const apiDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export default async function setup() {
  if (!/^skydrop_test_[0-9a-f]{16}$/.test(TEST_DB_NAME)) throw new Error('Expected isolated test database');
  const admin = new Client({ connectionString: ADMIN_DATABASE_URL });
  await admin.connect();
  await admin.query('CREATE DATABASE ' + TEST_DB_NAME);
  await admin.end();

  execSync('npx prisma migrate deploy', {
    cwd: apiDir,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL, DIRECT_DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'inherit',
  });
  return async () => {
    const cleanup = new Client({ connectionString: ADMIN_DATABASE_URL });
    await cleanup.connect();
    try {
      await cleanup.query('DROP DATABASE ' + TEST_DB_NAME + ' WITH (FORCE)');
    } finally { await cleanup.end(); }
  };
}
