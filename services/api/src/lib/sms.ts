import { config } from './config.js';
import { logger } from './logger.js';
import { AppError } from './errors.js';
import type { ParsedPhone } from './phone.js';

// Two kinds of OTP provider:
// - local: we generate the 6-digit code, store its HMAC, and the provider just
//   delivers the text (console, msg91).
// - remote: the provider generates AND checks the code (VerifyNow, Twilio
//   Verify). We store the provider's verification id and ask it to validate.
export type CheckResult = 'ok' | 'wrong' | 'expired' | 'already';

export interface LocalOtpProvider {
  kind: 'local';
  send(phone: string, message: string): Promise<void>;
}
export interface RemoteOtpProvider {
  kind: 'remote';
  start(phone: ParsedPhone): Promise<{ verificationId: string }>;
  check(verificationId: string, code: string): Promise<CheckResult>;
}
export type OtpProvider = LocalOtpProvider | RemoteOtpProvider;

const consoleProvider: LocalOtpProvider = {
  kind: 'local',
  async send(phone, message) {
    // The OTP only ever appears here, in console mode (never elsewhere).
    logger.info({ phone, sms: message }, 'SMS (console)');
  },
};

const notConfigured = (name: string): LocalOtpProvider => ({
  kind: 'local',
  async send() {
    throw new AppError(502, 'SMS_PROVIDER_ERROR', `${name} SMS provider is not configured yet`);
  },
});

// --- Message Central VerifyNow (v3) -----------------------------------------
const VN_BASE = 'https://cpaas.messagecentral.com';
const TIMEOUT_MS = 8000;
let vnToken: { value: string; expiresAt: number } | null = null;

async function vnFetch(url: string, init: RequestInit): Promise<{ status: number; body: Record<string, unknown> }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    let body: Record<string, unknown> = {};
    try {
      body = (await res.json()) as Record<string, unknown>;
    } catch {
      /* non-JSON */
    }
    return { status: res.status, body };
  } catch (err) {
    throw new AppError(502, 'SMS_PROVIDER_ERROR', 'VerifyNow unreachable', { cause: String((err as Error).message ?? err) });
  } finally {
    clearTimeout(timer);
  }
}

async function vnToken_(): Promise<string> {
  if (vnToken && vnToken.expiresAt > Date.now()) return vnToken.value;
  const country = (config.allowedPhonePrefixes[0] ?? '+91').replace('+', '');
  const q = new URLSearchParams({
    customerId: config.VERIFYNOW_CUSTOMER_ID,
    key: config.VERIFYNOW_AUTH_KEY,
    scope: 'NEW',
    country,
  });
  const { status, body } = await vnFetch(`${VN_BASE}/auth/v1/authentication/token?${q.toString()}`, {
    method: 'GET',
    headers: { accept: '*/*' },
  });
  const data = (body.data ?? {}) as Record<string, unknown>;
  const token = (body.token ?? data.token ?? data.authToken) as string | undefined;
  if (status !== 200 || !token) {
    throw new AppError(502, 'SMS_PROVIDER_ERROR', 'VerifyNow token request failed');
  }
  vnToken = { value: token, expiresAt: Date.now() + 23 * 60 * 60 * 1000 }; // token valid ~24h
  return token;
}

const verifyNowProvider: RemoteOtpProvider = {
  kind: 'remote',
  async start(phone) {
    const token = await vnToken_();
    const q = new URLSearchParams({
      countryCode: phone.countryCode,
      mobileNumber: phone.national,
      flowType: 'SMS',
      otpLength: '6',
    });
    const { status, body } = await vnFetch(`${VN_BASE}/verification/v3/send?${q.toString()}`, {
      method: 'POST',
      headers: { authToken: token, accept: '*/*' },
    });
    const data = (body.data ?? {}) as Record<string, unknown>;
    const verificationId = data.verificationId != null ? String(data.verificationId) : undefined;
    if (status !== 200 || !verificationId) {
      throw new AppError(502, 'SMS_PROVIDER_ERROR', 'VerifyNow send failed');
    }
    return { verificationId };
  },
  async check(verificationId, code) {
    const token = await vnToken_();
    const q = new URLSearchParams({ verificationId, code });
    const { body } = await vnFetch(`${VN_BASE}/verification/v3/validateOtp?${q.toString()}`, {
      method: 'GET',
      headers: { authToken: token, accept: '*/*' },
    });
    const data = (body.data ?? {}) as Record<string, unknown>;
    const rc = Number(body.responseCode ?? data.responseCode);
    const vStatus = data.verificationStatus as string | undefined;
    if (vStatus === 'VERIFICATION_COMPLETED' || rc === 200) return 'ok';
    if (rc === 702) return 'wrong'; // WRONG_OTP_PROVIDED
    if (rc === 705) return 'expired'; // VERIFICATION_EXPIRED
    if (rc === 703) return 'already'; // ALREADY_VERIFIED
    // Anything else (505 invalid id, 700, 800, network) is a provider error.
    throw new AppError(502, 'SMS_PROVIDER_ERROR', `VerifyNow validate failed (code ${rc || 'unknown'})`);
  },
};

export function getOtpProvider(): OtpProvider {
  switch (config.SMS_PROVIDER) {
    case 'verifynow':
      return verifyNowProvider;
    case 'twilio_verify':
      // shortcut: Twilio Verify not wired (India launch uses VerifyNow). Same
      // RemoteOtpProvider shape; add start()/check() against the Verify API when needed.
      return notConfigured('twilio_verify');
    case 'msg91':
      return notConfigured('msg91');
    default:
      return consoleProvider;
  }
}
