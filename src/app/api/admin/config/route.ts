import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/rbac';
import { FLAGS } from '@/config/flags';
import { isRedisConfigured } from '@/lib/ratelimit';

/**
 * GET /api/admin/config
 * View system configuration and feature flags
 */
export async function GET() {
  try {
    // Require admin role
    await requireRole('admin');

    // Check environment configuration
    const envConfig = {
      database: !!process.env.DATABASE_URL,
      nextAuth: {
        url: !!process.env.NEXTAUTH_URL,
        secret: !!process.env.NEXTAUTH_SECRET,
      },
      email: {
        configured: !!process.env.EMAIL_SERVER_HOST,
        from: process.env.EMAIL_FROM || 'not-set',
      },
      redis: {
        configured: isRedisConfigured(),
      },
      s3: {
        configured:
          !!process.env.AWS_ACCESS_KEY_ID &&
          !!process.env.AWS_SECRET_ACCESS_KEY &&
          !!process.env.AWS_REGION &&
          !!process.env.S3_BUCKET,
        bucket: process.env.S3_BUCKET || 'not-set',
        region: process.env.AWS_REGION || 'not-set',
      },
      cloudinary: {
        configured:
          !!process.env.CLOUDINARY_CLOUD_NAME &&
          !!process.env.CLOUDINARY_API_KEY &&
          !!process.env.CLOUDINARY_API_SECRET,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'not-set',
      },
      googleMaps: {
        configured: !!process.env.GOOGLE_MAPS_API_KEY,
      },
    };

    return NextResponse.json({
      flags: FLAGS,
      environment: envConfig,
      runtime: {
        nodeVersion: process.version,
        platform: process.platform,
        env: process.env.NODE_ENV,
      },
    });
  } catch (error: any) {
    console.error('Error fetching config:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    );
  }
}
