import { describe, it, expect, vi, afterAll } from 'vitest';

// Dev mode on + a real provider configured: the provider must NOT be called.
vi.stubEnv('OTP_DEV_MODE', 'true');
vi.stubEnv('SMS_PROVIDER', 'twilio_verify');
vi.stubEnv('TWILIO_ACCOUNT_SID', 'AC_x');
vi.stubEnv('TWILIO_AUTH_TOKEN', 'tok');
vi.stubEnv('TWILIO_VERIFY_SERVICE_SID', 'VA_x');
vi.stubEnv('TEST_PHONES', ''); // so our phone takes the dev path, not the test-phone path

const phone = '+919812345670';

describe('OTP_DEV_MODE bypasses the real SMS provider (no credits spent)', () => {
  afterAll(async () => {
    const { redis } = await import('../src/lib/redis.js');
    const { prisma } = await import('../src/lib/prisma.js');
    await redis.quit();
    await prisma.$disconnect();
  });

  it('returns dev_otp, never calls the provider, and the code verifies', async () => {
    const fetchSpy = vi.fn(async () => {
      throw new Error('SMS provider must not be called when OTP_DEV_MODE=true');
    });
    vi.stubGlobal('fetch', fetchSpy);

    const { requestOtp, verifyOtp } = await import('../src/services/auth.js');
    const out = await requestOtp({ phone, app: 'customer', ip: '9.9.9.9', userAgent: 'test' });
    expect(out.dev_otp).toMatch(/^\d{6}$/);
    expect(fetchSpy).not.toHaveBeenCalled();

    const v = await verifyOtp({ request_id: out.request_id, phone, otp: out.dev_otp!, ip: '9.9.9.9' });
    expect(v.access_token).toBeTruthy();
  });
});
