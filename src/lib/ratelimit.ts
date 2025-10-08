import { Ratelimit } from '@upstash/ratelimit';
import { redis } from './redis';

/**
 * Check if Redis is configured
 */
export function isRedisConfigured(): boolean {
  return redis !== null;
}

/**
 * Rate limiting buckets
 * 
 * Note: Rate limiting only works if Redis is configured.
 * If Redis is not configured, these will be null and rate limiting will be bypassed.
 */

// General API rate limit: 120 requests per minute
export const apiRateLimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, '1 m'),
      analytics: true,
      prefix: 'ratelimit:api',
    })
  : null;

// Auth endpoints: 10 requests per minute (stricter)
export const authRateLimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '1 m'),
      analytics: true,
      prefix: 'ratelimit:auth',
    })
  : null;

// Password reset: 5 requests per 10 minutes (very strict)
export const passwordRateLimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, '10 m'),
      analytics: true,
      prefix: 'ratelimit:password',
    })
  : null;

/**
 * Determine which rate limit bucket to use based on path
 */
export function getRateLimitForPath(path: string): typeof apiRateLimit {
  if (!isRedisConfigured()) {
    return null;
  }

  // Password reset endpoints
  if (path.includes('/api/auth/forgot-password') || path.includes('/api/auth/reset-password')) {
    return passwordRateLimit;
  }

  // Auth endpoints (sign in, sign up, etc.)
  if (path.startsWith('/api/auth')) {
    return authRateLimit;
  }

  // Default: general API rate limit
  if (path.startsWith('/api')) {
    return apiRateLimit;
  }

  return null;
}

/**
 * Extract IP address from request, accounting for proxies
 */
export function getClientIp(request: Request): string {
  // Try common proxy headers first
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for may contain multiple IPs, take the first one
    return forwarded.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Fallback to a default (rate limiting will apply globally if no IP)
  return '127.0.0.1';
}
