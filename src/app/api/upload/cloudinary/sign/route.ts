import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { requireAuth } from '@/lib/rbac';
import { z } from 'zod';

const signSchema = z.object({
  folder: z.string().optional(),
  public_id: z.string().optional(),
  tags: z.string().optional(),
});

/**
 * POST /api/upload/cloudinary/sign
 * Generate signature for Cloudinary upload
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    await requireAuth();

    // Check if Cloudinary is configured
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        { error: 'Cloudinary is not configured on this server' },
        { status: 503 }
      );
    }

    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    // Parse request body
    const body = await req.json();
    const { folder, public_id, tags } = signSchema.parse(body);

    // Prepare upload parameters
    const timestamp = Math.round(new Date().getTime() / 1000);
    const uploadParams: Record<string, any> = {
      timestamp,
    };

    if (folder) {
      uploadParams.folder = folder;
    }

    if (public_id) {
      uploadParams.public_id = public_id;
    }

    if (tags) {
      uploadParams.tags = tags;
    }

    // Generate signature
    const signature = cloudinary.utils.api_sign_request(
      uploadParams,
      process.env.CLOUDINARY_API_SECRET
    );

    return NextResponse.json({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      signature,
      folder: uploadParams.folder,
      tags: uploadParams.tags,
    });
  } catch (error: any) {
    console.error('Error generating Cloudinary signature:', error);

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
      { error: 'Failed to generate upload signature' },
      { status: 500 }
    );
  }
}
