// Derives the test database URL from the repo-root .env, so tests use the same
// Postgres server as dev (host port may differ per machine) but an isolated
// database that globalSetup creates and removes per run.
import { config as loadEnv } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(here, '../../../.env') });

const base =
  process.env.DATABASE_URL ?? 'postgresql://skydrop:skydrop@localhost:55432/skydrop';

export const ADMIN_DATABASE_URL = base;

const url = new URL(base);
const run = process.env.SKY_TEST_RUN;
if (run && !/^[0-9a-f]{16}$/.test(run)) throw new Error('Invalid test run ID');
export const TEST_DB_NAME = run ? 'skydrop_test_' + run : 'skydrop_test';
url.pathname = '/' + TEST_DB_NAME;
export const TEST_DATABASE_URL = url.toString();
