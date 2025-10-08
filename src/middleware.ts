import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRateLimitForPath, getClientIp, isRedisConfigured } from './lib/ratelimit';

/**
 * Middleware for rate limiting API routes
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip rate limiting for non-API routes
  if (!pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Skip rate limiting if Redis is not configured (development)
  if (!isRedisConfigured()) {
    console.log('⚠️  Redis not configured - rate limiting disabled');
    return NextResponse.next();
  }

  // Get appropriate rate limiter for this path
  const rateLimit = getRateLimitForPath(pathname);

  // If no rate limit applies, proceed
  if (!rateLimit) {
    return NextResponse.next();
  }

  // Get client IP
  const ip = getClientIp(request);

  try {
    // Check rate limit
    const { success, limit, remaining, reset } = await rateLimit.limit(ip);

    // Create response
    const response = success
      ? NextResponse.next()
      : NextResponse.json(
          { error: 'Too many requests. Please try again later.' },
          { status: 429 }
        );

    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', limit.toString());
    response.headers.set('X-RateLimit-Remaining', remaining.toString());
    response.headers.set('X-RateLimit-Reset', reset.toString());

    return response;
  } catch (error) {
    console.error('Rate limit error:', error);
    // On error, allow the request to proceed
    return NextResponse.next();
  }
}

/**
 * Matcher configuration
 * Apply middleware only to API routes
 */
export const config = {
  matcher: [
    '/api/:path*',
  ],
};
