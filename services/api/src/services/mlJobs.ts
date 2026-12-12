import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from '../lib/logger.js';

// Repo root (…/services/api/src/services -> up four).
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const PY = process.env.ML_PYTHON ?? (process.platform === 'win32' ? '.venv/Scripts/python' : '.venv/bin/python');

/** Fire the nightly ML CLI in the background (admin "Run now"). Detached: the
 * HTTP request returns immediately and the job logs its own ml_runs rows. */
export function runNightlyDetached(jobs: string[]): void {
  const child = spawn(PY, ['ml/jobs/run_nightly.py', '--jobs', jobs.join(',')], {
    cwd: ROOT, detached: true, stdio: 'ignore',
  });
  child.on('error', (e) => logger.error({ err: e }, 'nightly ML spawn failed'));
  child.unref();
}
