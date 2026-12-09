import { ApiError } from '../errors';

export interface ApiClientOptions {
  baseUrl: string;
  // Returns the current access token, or null when signed out.
  getToken?: () => string | null | Promise<string | null>;
  // Renew the access token on a 401; return true if a retry should be made.
  // Called at most once at a time; concurrent calls share one refresh.
  refresh?: () => Promise<boolean>;
  // Called when a request stays 401 after refresh (or with no refresh set).
  onUnauthorized?: () => void;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  lang?: 'en' | 'gu' | 'hi';
  // Internal: a request already retried after refresh, or one that must not
  // trigger refresh (the refresh call itself).
  retried?: boolean;
  skipRefresh?: boolean;
}

export class ApiClient {
  private refreshing: Promise<boolean> | null = null;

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

    if (res.status === 401 && this.opts.refresh && !options.retried && !options.skipRefresh) {
      if (await this.doRefresh()) return this.request<T>(path, { ...options, retried: true });
      this.opts.onUnauthorized?.();
    } else if (res.status === 401 && !options.skipRefresh) {
      this.opts.onUnauthorized?.();
    }

    if (!res.ok) throw await toApiError(res);

    // 204 / empty body
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  // One refresh at a time; other 401s wait on the same promise.
  private doRefresh(): Promise<boolean> {
    if (!this.refreshing) {
      this.refreshing = Promise.resolve(this.opts.refresh!())
        .catch(() => false)
        .finally(() => {
          this.refreshing = null;
        });
    }
    return this.refreshing;
  }

  get<T>(path: string, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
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
