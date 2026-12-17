import { config } from './config.js';
import { AppError } from './errors.js';

const TIMEOUT_MS = 5000;

// Typed client for the internal ML service. Sends X-Service-Token, times out at
// 5s, and turns any failure into AppError(502, ML_SERVICE_ERROR).
export async function mlFetch<T>(path: string, init: RequestInit = {}, timeout = TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${config.ML_SERVICE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'X-Service-Token': config.ML_SERVICE_TOKEN,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new AppError(502, 'ML_SERVICE_ERROR', `ML service returned ${res.status}`);
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(502, 'ML_SERVICE_ERROR', 'ML service unreachable', {
      cause: String((err as Error).message ?? err),
    });
  } finally {
    clearTimeout(timer);
  }
}

export const mlClient = {
  // Health check is the only live call in Sprint 0. Returns true only on 200 {status:"ok"}.
  async healthy(): Promise<boolean> {
    try {
      const body = await mlFetch<{ status: string }>('/ml/v1/health');
      return body.status === 'ok';
    } catch {
      return false;
    }
  },
};
