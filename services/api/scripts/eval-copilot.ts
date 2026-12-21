// S7-ML-03 eval. Needs the API database (seeded) and the ML service with a real model:
//   npx tsx scripts/eval-copilot.ts     (writes ml/reports/copilot.md)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mlFetch } from '../src/lib/mlClient.js';
import { runReadOnly } from '../src/services/copilot.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const cases = JSON.parse(readFileSync(resolve(root, 'ml/eval/copilot.json'), 'utf8')) as { question: string; sql: string }[];
const key = (rows: unknown[][]) => JSON.stringify(rows.map((r) => r.map(String).sort()).sort());

let right = 0;
let engine = '';
const misses: string[] = [];
for (const c of cases) {
  try {
    const got = await mlFetch<{ sql: string; engine: string }>('/ml/v1/copilot/sql',
      { method: 'POST', body: JSON.stringify({ question: c.question }) }, 60000);
    engine = got.engine;
    if (key((await runReadOnly(got.sql)).rows) === key((await runReadOnly(c.sql)).rows)) right++;
    else misses.push(c.question);
  } catch (err) {
    misses.push(`${c.question} (${(err as Error).message})`);
  }
}
const report = ['# Copilot eval (S7-ML-03)', '', `Engine: **${engine || 'none'}**. Simulated data.`,
  `Correct: ${right}/${cases.length} (target 20).`, '', '## Misses', ...(misses.length ? misses.map((m) => '- ' + m) : ['None'])];
writeFileSync(resolve(root, 'ml/reports/copilot.md'), report.join('\n') + '\n');
console.log(report.join('\n'));
process.exit(right >= 20 ? 0 : 1);
