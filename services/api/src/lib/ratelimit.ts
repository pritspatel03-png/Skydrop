import { redis } from './redis.js';
import { AppError } from './errors.js';

// Fixed-window counter in Redis. If Redis is unreachable we fail open (do not
// block login in dev) rather than erroring.
export async function rateLimit(key: string, limit: number, windowS: number): Promise<void> {
  try {
    if (redis.status === 'wait' || redis.status === 'end') await redis.connect();
  } catch {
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
