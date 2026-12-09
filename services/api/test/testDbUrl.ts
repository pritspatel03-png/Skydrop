// Derives the test database URL from the repo-root .env, so tests use the same
// Postgres server as dev (host port may differ per machine) but an isolated
// `skydrop_test` database that globalSetup rebuilds each run.
import { config as loadEnv } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(here, '../../../.env') });

const base =
  process.env.DATABASE_URL ?? 'postgresql://skydrop:skydrop@localhost:55432/skydrop';

export const ADMIN_DATABASE_URL = base;

const url = new URL(base);
url.pathname = '/skydrop_test';
export const TEST_DATABASE_URL = url.toString();
