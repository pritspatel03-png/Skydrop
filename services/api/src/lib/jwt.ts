import crypto from 'node:crypto';
import { config } from './config.js';
import { AppError } from './errors.js';

// Minimal HS256 JWT (no dependency). Only HS256 is accepted on verify, so there
// is no algorithm-confusion surface.
const ACCESS_TTL_S = 15 * 60;
export const ACCESS_EXPIRES_IN = ACCESS_TTL_S;

export interface AccessClaims {
  sub: string;
  role: string;
  hub_id: string | null;
  is_pharmacist: boolean;
}

const b64url = (b: Buffer) => b.toString('base64url');

function sign(data: string): string {
  return b64url(crypto.createHmac('sha256', config.JWT_SECRET).update(data).digest());
}

export function signAccess(claims: AccessClaims): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payload = b64url(Buffer.from(JSON.stringify({ ...claims, iat: now, exp: now + ACCESS_TTL_S })));
  const data = `${header}.${payload}`;
  return `${data}.${sign(data)}`;
}

export function verifyAccess(token: string): AccessClaims & { exp: number } {
  const parts = token.split('.');
  if (parts.length !== 3) throw new AppError(401, 'TOKEN_INVALID', 'Malformed token');
  const [h, p, s] = parts;
  let header: { alg?: string };
  try {
    header = JSON.parse(Buffer.from(h, 'base64url').toString());
  } catch {
    throw new AppError(401, 'TOKEN_INVALID', 'Malformed token');
  }
  if (header.alg !== 'HS256') throw new AppError(401, 'TOKEN_INVALID', 'Unsupported token algorithm');
  const expected = Buffer.from(sign(`${h}.${p}`));
  const got = Buffer.from(s);
  if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected)) {
    throw new AppError(401, 'TOKEN_INVALID', 'Bad token signature');
  }
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString());
  if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new AppError(401, 'TOKEN_EXPIRED', 'Access token expired');
  }
  return payload;
}
