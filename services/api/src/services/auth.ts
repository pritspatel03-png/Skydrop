import crypto from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { newId } from '../lib/ids.js';
import { AppError } from '../lib/errors.js';
import { rateLimit } from '../lib/ratelimit.js';
import { getOtpProvider } from '../lib/sms.js';
import { validatePhone } from '../lib/phone.js';
import { signAccess, ACCESS_EXPIRES_IN } from '../lib/jwt.js';

const OTP_TTL_S = 300;
const RESEND_AFTER_S = 30;
const MAX_ATTEMPTS = 5;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type AppKind = 'customer' | 'hub' | 'dashboard';

const hmacOtp = (otp: string) =>
  crypto.createHmac('sha256', config.OTP_PEPPER).update(otp).digest('hex');
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

function ctEqHex(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function roleAllowedForApp(app: AppKind, role: string): boolean {
  if (app === 'customer') return true;
  if (app === 'hub') return role === 'hub_staff' || role === 'admin';
  return role === 'dispatcher' || role === 'admin'; // dashboard
}

async function audit(action: string, actorUserId: string | null, payload: Prisma.InputJsonValue) {
  await prisma.auditLog.create({ data: { action, actorUserId, entity: 'auth', payload } });
}

function publicUser(u: {
  id: string; phone: string; name: string | null; role: string; language: string;
  hubId: string | null; isPharmacist: boolean; defaultDropPointId: string | null;
}) {
  return {
    id: u.id, phone: u.phone, name: u.name, role: u.role, language: 'en',
    hub_id: u.hubId, is_pharmacist: u.isPharmacist, default_drop_point_id: u.defaultDropPointId,
  };
}

export async function requestOtp(input: {
  phone: string; app: AppKind; ip: string; userAgent: string;
}) {
  const { app, ip, userAgent } = input;
  const parsed = validatePhone(input.phone); // 422 INVALID_PHONE before any rate-limit cost
  const phone = parsed.e164;
  await rateLimit(`otp:phone:${phone}`, 3, 600);
  await rateLimit(`otp:ip:${ip}`, 10, 3600);

  if (app !== 'customer') {
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !roleAllowedForApp(app, user.role)) {
      throw new AppError(403, 'ROLE_NOT_ALLOWED', 'This number cannot use this app');
    }
  }

  const provider = getOtpProvider();
  const isTest = config.NODE_ENV !== 'production' && config.testPhones.includes(phone);

  // One active request per phone: cancel any earlier unconsumed ones.
  await prisma.otpRequest.updateMany({
    where: { phone, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  const id = newId('otp');
  const base = {
    id, phone, app, attempts: 0,
    expiresAt: new Date(Date.now() + OTP_TTL_S * 1000), ip, userAgent,
  };

  // In dev mode (OTP_DEV_MODE=true) or for test numbers, never call the real SMS
  // provider: generate a local code (returned as dev_otp) instead, so Twilio/
  // VerifyNow credits aren't spent during development.
  const useLocal = isTest || config.OTP_DEV_MODE;
  if (provider.kind === 'remote' && !useLocal) {
    let verificationId: string;
    try {
      ({ verificationId } = await provider.start(parsed));
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError(502, 'SMS_PROVIDER_ERROR', 'Could not send the OTP SMS');
    }
    await prisma.otpRequest.create({ data: { ...base, otpHash: '', providerRef: verificationId } });
    // The provider owns the code, so there is no dev_otp to return.
    return { request_id: id, expires_in: OTP_TTL_S, resend_after: RESEND_AFTER_S };
  }

  const otp = isTest ? '123456' : crypto.randomInt(100000, 1000000).toString();
  await prisma.otpRequest.create({ data: { ...base, otpHash: hmacOtp(otp), providerRef: null } });
  // Real SMS only outside dev/test and when the provider can actually send (local kind).
  if (!useLocal && provider.kind === 'local') {
    try {
      await provider.send(phone, `Your SkyDrop code is ${otp}. Valid 5 minutes.`);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError(502, 'SMS_PROVIDER_ERROR', 'Could not send the OTP SMS');
    }
  }

  return {
    request_id: id,
    expires_in: OTP_TTL_S,
    resend_after: RESEND_AFTER_S,
    ...(config.OTP_DEV_MODE ? { dev_otp: otp } : {}),
  };
}

export async function verifyOtp(input: {
  request_id: string; phone: string; otp: string;
  device?: unknown; ip: string;
}) {
  const { request_id, phone, otp, device, ip } = input;
  await rateLimit(`otp:verify:ip:${ip}`, 10, 60);

  const req = await prisma.otpRequest.findUnique({ where: { id: request_id } });
  if (!req || req.phone !== phone) throw new AppError(401, 'INVALID_OTP', 'Invalid code', { attempts_left: MAX_ATTEMPTS });
  const app = req.app as AppKind;
  if (req.consumedAt) throw new AppError(409, 'OTP_ALREADY_USED', 'This code was already used');
  if (req.expiresAt.getTime() < Date.now()) throw new AppError(410, 'OTP_EXPIRED', 'This code has expired');
  if (req.attempts >= MAX_ATTEMPTS) throw new AppError(423, 'TOO_MANY_ATTEMPTS', 'Too many wrong attempts');

  // Remote provider (VerifyNow): it owns the code. Our expiry/attempt limits
  // above still apply; the provider only tells us right/wrong/expired/already.
  let ok: boolean;
  if (req.providerRef) {
    const provider = getOtpProvider();
    if (provider.kind !== 'remote') throw new AppError(502, 'SMS_PROVIDER_ERROR', 'OTP provider changed; request again');
    const result = await provider.check(req.providerRef, otp);
    if (result === 'expired') throw new AppError(410, 'OTP_EXPIRED', 'This code has expired');
    if (result === 'already') throw new AppError(409, 'OTP_ALREADY_USED', 'This code was already used');
    ok = result === 'ok';
  } else {
    ok = ctEqHex(hmacOtp(otp), req.otpHash);
  }

  if (!ok) {
    const { attempts } = await prisma.otpRequest.update({ where: { id: req.id }, data: { attempts: { increment: 1 } }, select: { attempts: true } });
    if (attempts >= MAX_ATTEMPTS) {
      throw new AppError(423, 'TOO_MANY_ATTEMPTS', 'Too many wrong attempts');
    }
    throw new AppError(401, 'INVALID_OTP', 'Invalid code', { attempts_left: MAX_ATTEMPTS - attempts });
  }

  await prisma.otpRequest.update({ where: { id: req.id }, data: { consumedAt: new Date() } });

  let user = await prisma.user.findUnique({ where: { phone } });
  let isNew = false;
  if (!user) {
    if (app !== 'customer') throw new AppError(403, 'ROLE_NOT_ALLOWED', 'This number cannot use this app');
    user = await prisma.user.create({ data: { id: newId('usr'), phone, role: 'customer' } });
    isNew = true;
  }
  if (!roleAllowedForApp(app, user.role)) {
    throw new AppError(403, 'ROLE_NOT_ALLOWED', 'This number cannot use this app');
  }

  const tokens = await issueTokens(user, device ?? {});
  await audit('login', user.id, { app, is_new: isNew });

  return {
    access_token: tokens.access,
    refresh_token: tokens.refresh,
    token_type: 'Bearer',
    expires_in: ACCESS_EXPIRES_IN,
    user: { ...publicUser(user), is_new: isNew },
  };
}

async function issueTokens(
  user: { id: string; role: string; hubId: string | null; isPharmacist: boolean },
  device: unknown,
  familyId = newId('fam'),
) {
  const access = signAccess({
    sub: user.id, role: user.role, hub_id: user.hubId, is_pharmacist: user.isPharmacist,
  });
  const raw = crypto.randomBytes(32).toString('base64url');
  await prisma.refreshToken.create({
    data: {
      id: newId('rt'), userId: user.id, tokenHash: sha256(raw), familyId,
      device: (device ?? {}) as Prisma.InputJsonValue,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS), lastUsedAt: new Date(),
    },
  });
  return { access, refresh: raw };
}

export async function refresh(rawToken: string) {
  const row = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(rawToken) } });
  if (!row) throw new AppError(401, 'REFRESH_INVALID', 'Unknown refresh token');

  if (row.revokedAt || row.replacedById) {
    // A rotated-away token was presented again: assume theft, kill the family.
    await prisma.refreshToken.updateMany({
      where: { familyId: row.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await audit('refresh_reuse', row.userId, { family_id: row.familyId });
    throw new AppError(401, 'REFRESH_REUSED', 'Refresh token reuse detected; please log in again');
  }
  if (row.expiresAt.getTime() < Date.now()) throw new AppError(401, 'REFRESH_INVALID', 'Refresh token expired');

  const user = await prisma.user.findUnique({ where: { id: row.userId } });
  if (!user) throw new AppError(401, 'REFRESH_INVALID', 'User not found');

  // Claim the old token first. Only one of two parallel refreshes gets count 1; the other is a reuse.
  const claimed = await prisma.refreshToken.updateMany({
    where: { id: row.id, revokedAt: null, replacedById: null },
    data: { revokedAt: new Date(), lastUsedAt: new Date() },
  });
  if (claimed.count === 0) {
    await prisma.refreshToken.updateMany({ where: { familyId: row.familyId, revokedAt: null }, data: { revokedAt: new Date() } });
    await audit('refresh_reuse', row.userId, { family_id: row.familyId });
    throw new AppError(401, 'REFRESH_REUSED', 'Refresh token reuse detected; please log in again');
  }
  const next = await issueTokens(user, row.device, row.familyId);
  const replacement = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(next.refresh) } });
  await prisma.refreshToken.update({ where: { id: row.id }, data: { replacedById: replacement?.id } });
  await audit('refresh', user.id, { family_id: row.familyId });

  return { access_token: next.access, refresh_token: next.refresh, expires_in: ACCESS_EXPIRES_IN };
}

export async function logout(input: { rawToken?: string; allDevicesUserId?: string }) {
  if (input.allDevicesUserId) {
    await prisma.refreshToken.updateMany({
      where: { userId: input.allDevicesUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await audit('logout', input.allDevicesUserId, { all_devices: true });
    return;
  }
  if (input.rawToken) {
    const row = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(input.rawToken) } });
    if (row) {
      await prisma.refreshToken.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
      await audit('logout', row.userId, { all_devices: false });
    }
  }
}
