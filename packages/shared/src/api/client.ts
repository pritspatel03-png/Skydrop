import { ApiError } from '../errors';

export interface ApiClientOptions {
  baseUrl: string;
  // Returns the current access token, or null when signed out.
  getToken?: () => string | null | Promise<string | null>;
  // Called on 401 so the app can log the user out / refresh (Sprint 1).
  onUnauthorized?: () => void;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  lang?: 'en' | 'gu' | 'hi';
}

export class ApiClient {
  constructor(private opts: ApiClientOptions) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const token = (await this.opts.getToken?.()) ?? null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.lang ? { 'Accept-Language': options.lang } : {}),
      ...options.headers,
    };

    const res = await fetch(`${this.opts.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    if (res.status === 401) this.opts.onUnauthorized?.();

    if (!res.ok) throw await toApiError(res);

    // 204 / empty body
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  get<T>(path: string, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }
}

// Convert the server's { error: { code, message, details } } into a typed ApiError.
async function toApiError(res: Response): Promise<ApiError> {
  let code = 'INTERNAL_ERROR';
  let message = res.statusText || 'Request failed';
  let details: Record<string, unknown> = {};
  try {
    const body = (await res.json()) as {
      error?: { code?: string; message?: string; details?: Record<string, unknown> };
    };
    if (body.error) {
      code = body.error.code ?? code;
      message = body.error.message ?? message;
      details = body.error.details ?? {};
    }
  } catch {
    // non-JSON error body — keep defaults
  }
  return new ApiError(code, message, res.status, details);
}
