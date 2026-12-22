import { redis } from './redis.js';
import { AppError } from './errors.js';
import { config } from './config.js';

// Fixed-window counter in Redis. If Redis is unreachable we fail open in dev (do not
// block login) but fail closed in production, so an outage cannot switch off OTP throttling.
export async function rateLimit(key: string, limit: number, windowS: number): Promise<void> {
  try {
    if (redis.status === 'wait' || redis.status === 'end') await redis.connect();
  } catch {
    if (config.NODE_ENV === 'production') throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Please try again in a moment');
    return;
  }
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, windowS);
  if (n > limit) {
    const ttl = await redis.ttl(key);
    throw new AppError(429, 'TOO_MANY_REQUESTS', 'Too many requests', {
      retry_after_s: ttl > 0 ? ttl : windowS,
    });
  }
}
