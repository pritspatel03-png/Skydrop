import { describe, it, expect, vi, afterEach } from 'vitest';
import { ApiClient } from './client';
import { ApiError } from '../errors';

function mockFetch(tokenRef: { v: string }) {
  // 401 while the token is stale, 200 once it has been refreshed.
  return vi.fn(async (_url: string, init: { headers: Record<string, string> }) => {
    const ok = init.headers.Authorization === 'Bearer new';
    return {
      ok, status: ok ? 200 : 401,
      json: async () => (ok ? { data: 1 } : { error: { code: 'TOKEN_EXPIRED', message: 'x' } }),
    } as Response;
  });
}

afterEach(() => vi.restoreAllMocks());

describe('ApiClient refresh', () => {
  it('refreshes once for concurrent 401s and retries', async () => {
    const tokenRef = { v: 'old' };
    global.fetch = mockFetch(tokenRef) as unknown as typeof fetch;
    const refresh = vi.fn(async () => {
      tokenRef.v = 'new';
      return true;
    });
    const client = new ApiClient({ baseUrl: '', getToken: () => tokenRef.v, refresh });

    const [a, b] = await Promise.all([client.get('/a'), client.get('/b')]);
    expect(a).toEqual({ data: 1 });
    expect(b).toEqual({ data: 1 });
    expect(refresh).toHaveBeenCalledTimes(1); // single-flight
  });

  it('calls onUnauthorized and throws when refresh fails', async () => {
    const tokenRef = { v: 'old' };
    global.fetch = mockFetch(tokenRef) as unknown as typeof fetch;
    const onUnauthorized = vi.fn();
    const client = new ApiClient({ baseUrl: '', getToken: () => tokenRef.v, refresh: async () => false, onUnauthorized });

    await expect(client.get('/a')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('does not refresh when skipRefresh is set (the refresh call itself)', async () => {
    const tokenRef = { v: 'old' };
    global.fetch = mockFetch(tokenRef) as unknown as typeof fetch;
    const refresh = vi.fn(async () => true);
    const client = new ApiClient({ baseUrl: '', getToken: () => tokenRef.v, refresh });

    await expect(client.post('/auth/refresh', {}, { skipRefresh: true })).rejects.toBeInstanceOf(ApiError);
    expect(refresh).not.toHaveBeenCalled();
  });
});
