import { config } from './config.js';
import { AppError } from './errors.js';

const TIMEOUT_MS = 5000;
const PASS_THROUGH = ['AUDIO_TOO_LONG', 'SPEECH_PROVIDER_ERROR', 'EMPTY_MESSAGE', 'QUERY_BLOCKED', 'QUERY_TIMEOUT', 'MODEL_UNAVAILABLE', 'SOLVER_TIMEOUT', 'UNREADABLE_IMAGE'];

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
      // Errors the user can act on keep their code; everything else is our problem.
      const body = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string; details?: object } } | null;
      const code = body?.error?.code ?? '';
      if (PASS_THROUGH.includes(code))
        throw new AppError(res.status, code, body!.error!.message ?? code, body!.error!.details as Record<string, unknown>);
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
