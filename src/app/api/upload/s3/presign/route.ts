import { NextRequest, NextResponse } from 'next/server';
import { S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { requireAuth } from '@/lib/rbac';
import { z } from 'zod';

const presignSchema = z.object({
  contentType: z.string(),
  ext: z.string(),
  dir: z.enum(['events', 'organizers', 'users']).optional(),
});

/**
 * POST /api/upload/s3/presign
 * Generate presigned POST URL for direct S3 upload
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const { user } = await requireAuth();

    // Check if S3 is configured
    if (
      !process.env.AWS_ACCESS_KEY_ID ||
      !process.env.AWS_SECRET_ACCESS_KEY ||
      !process.env.AWS_REGION ||
      !process.env.S3_BUCKET
    ) {
      return NextResponse.json(
        { error: 'S3 is not configured on this server' },
        { status: 503 }
      );
    }

    // Parse request body
    const body = await req.json();
    const { contentType, ext, dir = 'uploads' } = presignSchema.parse(body);

    // Validate content type (only images)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json(
        { error: 'Invalid content type. Only images are allowed.' },
        { status: 400 }
      );
    }

    // Initialize S3 client
    const s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const filename = `${dir}/${user.id}/${timestamp}-${randomString}${ext}`;

    // Create presigned POST
    const { url, fields } = await createPresignedPost(s3Client, {
      Bucket: process.env.S3_BUCKET,
      Key: filename,
      Conditions: [
        ['content-length-range', 0, 10485760], // Max 10MB
        ['eq', '$Content-Type', contentType],
      ],
      Fields: {
        'Content-Type': contentType,
      },
      Expires: 60, // 60 seconds to upload
    });

    // Construct public URL
    const publicUrl = process.env.S3_PUBLIC_URL_BASE
      ? `${process.env.S3_PUBLIC_URL_BASE}/${filename}`
      : `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${filename}`;

    return NextResponse.json({
      url,
      fields,
      publicUrl,
      key: filename,
    });
  } catch (error: any) {
    console.error('Error generating S3 presigned URL:', error);

    if (error.message === 'Unauthorized' || error.message?.includes('permissions')) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    );
  }
}
