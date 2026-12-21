// S7-ML-03: run the question's SQL as a role that can only read the report views.
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { mlFetch } from '../lib/mlClient.js';

type Cell = string | number | boolean | null;

const cell = (v: unknown): Cell => {
  if (v == null) return null;
  if (typeof v === 'bigint' || v instanceof Prisma.Decimal) return Number(v);
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return typeof v === 'object' ? JSON.stringify(v) : (v as Cell);
};

/** Read-only, five seconds, report views only. */
export async function runReadOnly(sql: string): Promise<{ columns: string[]; rows: Cell[][] }> {
  const records = await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    await tx.$executeRawUnsafe("SET LOCAL statement_timeout = '5s'");
    await tx.$executeRawUnsafe('SET LOCAL ROLE copilot_ro');
    return tx.$queryRawUnsafe<Record<string, unknown>[]>(sql);
  }, { timeout: 8000 });
  const columns = records.length ? Object.keys(records[0]) : [];
  return { columns, rows: records.map((r) => columns.map((c) => cell(r[c]))) };
}

export function chartFor(columns: string[], rows: Cell[][]) {
  if (rows.length < 2 || rows.length > 50) return null;
  const y = columns.findIndex((_, i) => i > 0 && rows.every((r) => typeof r[i] === 'number'));
  if (y < 0 || typeof rows[0][0] === 'number') return null;
  return { type: /date|hour|day/.test(columns[0]) ? 'line' : 'bar', x: columns[0], y: columns[y] };
}

function explain(columns: string[], rows: Cell[][], chart: ReturnType<typeof chartFor>): string {
  const word = (s: string) => s.replaceAll('_', ' ');
  if (!rows.length) return 'Nothing matched that question.';
  if (chart) {
    const y = columns.indexOf(chart.y);
    const top = rows.reduce((a, b) => (Number(b[y]) > Number(a[y]) ? b : a));
    return `${rows.length} rows. ${top[0]} has the highest ${word(chart.y)}: ${top[y]}.`;
  }
  if (rows.length === 1) return columns.map((c, i) => `${word(c)}: ${rows[0][i] ?? 'none'}`).join(', ') + '.';
  return `${rows.length} rows.`;
}

export async function askCopilot(question: string, userId: string) {
  const started = Date.now();
  let sql: string | null = null;
  const log = (blocked: boolean, reason: string | null) =>
    prisma.copilotQuery.create({ data: { userId, question, sql, blocked, reason, ms: Date.now() - started } });
  try {
    const ml = await mlFetch<{ sql: string; engine: string }>('/ml/v1/copilot/sql', { method: 'POST', body: JSON.stringify({ question }) }, 35000);
    sql = ml.sql;
    const { columns, rows } = await runReadOnly(sql);
    const chart = chartFor(columns, rows);
    await log(false, null);
    return { question, sql, columns, rows, chart, explanation: explain(columns, rows, chart), blocked: false, ms: Date.now() - started };
  } catch (err) {
    const message = String((err as Error).message);
    if (err instanceof AppError) {
      await log(err.code === 'QUERY_BLOCKED', String(err.details?.reason ?? err.code));
      throw err;
    }
    await log(false, 'QUERY_FAILED');
    if (/statement timeout|57014|Transaction already closed/i.test(message))
      throw new AppError(504, 'QUERY_TIMEOUT', 'That question takes too long. Try a shorter time range.');
    if (/permission denied|42501/i.test(message))
      throw new AppError(422, 'QUERY_BLOCKED', 'Only questions that read reports are allowed', { reason: 'TABLE_NOT_ALLOWED' });
    throw new AppError(422, 'QUERY_FAILED', 'I could not turn that into a working query. Try rephrasing it.');
  }
}

export const copilotHistory = (userId: string) =>
  prisma.copilotQuery.findMany({
    where: { userId, blocked: false }, orderBy: { createdAt: 'desc' }, take: 20,
    select: { question: true, createdAt: true },
  });
