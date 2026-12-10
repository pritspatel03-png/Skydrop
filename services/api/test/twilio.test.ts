import { describe, it, expect, beforeEach, vi } from 'vitest';

// Switch the provider to twilio_verify for this file, then load the module fresh.
vi.stubEnv('SMS_PROVIDER', 'twilio_verify');
vi.stubEnv('TWILIO_ACCOUNT_SID', 'AC_TEST');
vi.stubEnv('TWILIO_AUTH_TOKEN', 'tok');
vi.stubEnv('TWILIO_VERIFY_SERVICE_SID', 'VA_TEST');

const phone = { e164: '+15145550123', countryCode: '1', national: '5145550123' };

function mockFetch(handler: (url: string, init: RequestInit) => { status: number; body: unknown }) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    const { status, body } = handler(String(url), init);
    return { status, ok: status >= 200 && status < 300, json: async () => body } as unknown as Response;
  }));
}

async function provider() {
  const mod = await import('../src/lib/sms.js');
  const p = mod.getOtpProvider();
  if (p.kind !== 'remote') throw new Error('expected remote provider');
  return p;
}

describe('GOLIVE-1 Twilio Verify provider', () => {
  beforeEach(() => vi.resetModules());

  it('start() POSTs To+Channel to /Verifications and returns the sid', async () => {
    let seenBody = '';
    mockFetch((url, init) => {
      seenBody = String(init.body);
      if (url.endsWith('/Verifications')) return { status: 201, body: { sid: 'VE123', status: 'pending' } };
      return { status: 404, body: {} };
    });
    const p = await provider();
    expect(await p.start(phone)).toEqual({ verificationId: 'VE123' });
    expect(seenBody).toContain('To=%2B15145550123');
    expect(seenBody).toContain('Channel=sms');
  });

  it('check() maps approved/pending/404/max_attempts correctly', async () => {
    const make = (status: number, body: unknown) => {
      mockFetch(() => ({ status, body }));
      return provider();
    };
    expect(await (await make(200, { status: 'approved' })).check('VE1', '111111')).toBe('ok');
    vi.resetModules();
    expect(await (await make(200, { status: 'pending' })).check('VE1', '000000')).toBe('wrong');
    vi.resetModules();
    expect(await (await make(404, {})).check('VE1', '000000')).toBe('expired');
    vi.resetModules();
    expect(await (await make(200, { status: 'max_attempts_reached' })).check('VE1', '000000')).toBe('expired');
  });

  it('send failure maps to SMS_PROVIDER_ERROR (502)', async () => {
    mockFetch(() => ({ status: 500, body: { message: 'boom' } }));
    const p = await provider();
    await expect(p.start(phone)).rejects.toMatchObject({ status: 502, code: 'SMS_PROVIDER_ERROR' });
  });

  it('network error maps to SMS_PROVIDER_ERROR (502)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('ECONNREFUSED'); }));
    const p = await provider();
    await expect(p.start(phone)).rejects.toMatchObject({ status: 502, code: 'SMS_PROVIDER_ERROR' });
  });
});
