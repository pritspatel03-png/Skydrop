// S9-FE-06/10: when the alarm rings, the tag check, and the offline queue.
jest.mock('expo-secure-store', () => {
  const store: Record<string, string> = {};
  return { getItemAsync: jest.fn(async (k: string) => store[k] ?? null), setItemAsync: jest.fn(async (k: string, v: string) => { store[k] = v; }), deleteItemAsync: jest.fn() };
});
jest.mock('../lib/api', () => ({ api: { post: jest.fn(), get: jest.fn() }, apiBaseUrl: 'http://x' }));

/* eslint-disable @typescript-eslint/no-require-imports */
const { ringing, sameTag, enqueue, flush } = require('../lib/s9');
const { api } = require('../lib/api');

const alert = (over: object) => ({ id: 'SOS-1', status: 'received', owner_id: null, offered_to_id: null, ...over });

describe('S9-FE-06 alarm', () => {
  it('AC2 stops everywhere once one person owns the request', () => {
    expect(ringing([alert({})], 'me')?.id).toBe('SOS-1');
    expect(ringing([alert({ owner_id: 'other', status: 'owned' })], 'me')).toBeUndefined();
    expect(ringing([alert({ owner_id: 'other', offered_to_id: 'me' })], 'me')?.id).toBe('SOS-1');
    expect(ringing([alert({ status: 'cancelled' })], 'me')).toBeUndefined();
  });
});

describe('S9-FE-10 rentals', () => {
  it('AC2 a wrong tag cannot continue', () => {
    expect(sameTag(' cr-07 ', 'CR-07')).toBe(true);
    expect(sameTag('CR-05', 'CR-07')).toBe(false);
  });
  it('AC3 keeps work while offline, then sends each step once and in order', async () => {
    api.post.mockRejectedValue(new Error('offline'));
    expect(await enqueue({ path: '/a' }, { path: '/b' })).toBe(2);
    api.post.mockClear();
    api.post.mockResolvedValue({});
    expect(await flush()).toBe(0);
    await flush();
    expect(api.post.mock.calls.map((c: unknown[]) => c[0])).toEqual(['/a', '/b']);
  });
});

describe('S9-FE-10 refused steps', () => {
  it('drops only the refused booking, and keeps the others', async () => {
    api.post.mockReset();
    api.post.mockRejectedValueOnce(Object.assign(new Error('Wrong tag'), { status: 409 })).mockResolvedValue({});
    await expect(enqueue({ path: '/api/v1/hub/rentals/RN-1/check-out' }, { path: '/api/v1/hub/rentals/RN-1/dispatch' }, { path: '/api/v1/hub/rentals/RN-2/dispatch' }))
      .rejects.toThrow('Wrong tag');
    expect(api.post.mock.calls.map((c: unknown[]) => c[0])).toEqual(['/api/v1/hub/rentals/RN-1/check-out', '/api/v1/hub/rentals/RN-2/dispatch']);
  });
});
