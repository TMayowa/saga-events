import { Redis } from '@upstash/redis';

/**
 * Redis client for rate limiting and caching
 * Uses Upstash Redis REST API (Edge-compatible)
 */
export const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

/**
 * Check if Redis is configured
 */
export function isRedisConfigured(): boolean {
  return redis !== null;
}
