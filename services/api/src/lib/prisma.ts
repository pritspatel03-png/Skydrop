import { Pool } from 'pg';
import { config } from './config.js';

// Sprint 0 has no Prisma models yet (business tables arrive in S1-BE-01), and
// `prisma generate` refuses to build a client with no models. So the health DB
// ping uses a raw pg pool here. The generated PrismaClient is wired in at
// S1-BE-01 once models exist; this file keeps the `prisma` import path stable.
let pool: Pool | undefined;

function getPool(): Pool {
  pool ??= new Pool({ connectionString: config.DATABASE_URL, max: 2 });
  return pool;
}

export async function dbOk(): Promise<boolean> {
  try {
    await getPool().query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}
