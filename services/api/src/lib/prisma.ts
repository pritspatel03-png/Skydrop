import { PrismaClient } from '@prisma/client';

// Single Prisma client for the process (models exist from S1-BE-01).
export const prisma = new PrismaClient();

export async function dbOk(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
