import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/rbac';
import { prisma } from '@/lib/db';
import { redis } from '@/lib/redis';
import { isRedisConfigured } from '@/lib/ratelimit';
import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';
import { v2 as cloudinary } from 'cloudinary';

interface HealthCheckResult {
  ok: boolean;
  ms?: number;
  error?: string;
}

/**
 * GET /api/admin/health
 * Deep health check of all system components
 */
export async function GET() {
  try {
    // Require admin role
    await requireRole('admin');

    const startTime = Date.now();
    const results: Record<string, HealthCheckResult> = {};

    // Check Database
    try {
      const dbStart = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      results.db = { ok: true, ms: Date.now() - dbStart };
    } catch (error: any) {
      results.db = { ok: false, error: error.message };
    }

    // Check Redis
    if (isRedisConfigured() && redis) {
      try {
        const redisStart = Date.now();
        await redis.ping();
        results.redis = { ok: true, ms: Date.now() - redisStart };
      } catch (error: any) {
        results.redis = { ok: false, error: error.message };
      }
    } else {
      results.redis = { ok: false, error: 'Not configured' };
    }

    // Check S3
    if (
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_REGION &&
      process.env.S3_BUCKET
    ) {
      try {
        const s3Start = Date.now();
        const s3Client = new S3Client({
          region: process.env.AWS_REGION,
          credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          },
        });
        await s3Client.send(new HeadBucketCommand({ Bucket: process.env.S3_BUCKET }));
        results.s3 = { ok: true, ms: Date.now() - s3Start };
      } catch (error: any) {
        results.s3 = { ok: false, error: error.message };
      }
    } else {
      results.s3 = { ok: false, error: 'Not configured' };
    }

    // Check Cloudinary
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        const cloudinaryStart = Date.now();
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });
        // Cloudinary doesn't have a ping, so we just check config
        results.cloudinary = { ok: true, ms: Date.now() - cloudinaryStart };
      } catch (error: any) {
        results.cloudinary = { ok: false, error: error.message };
      }
    } else {
      results.cloudinary = { ok: false, error: 'Not configured' };
    }

    const totalMs = Date.now() - startTime;
    const allOk = Object.values(results).every((r) => r.ok);

    const response = {
      ok: allOk,
      totalMs,
      results,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      status: allOk ? 200 : 503,
    });
  } catch (error: any) {
    console.error('Error in health check:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Health check failed', details: error.message },
      { status: 500 }
    );
  }
}
