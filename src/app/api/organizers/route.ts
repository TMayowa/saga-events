import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

const OrganizerCreateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  bio: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  contactEmail: z.string().email().optional().or(z.literal(''))
});

// GET /api/organizers - List all organizers
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    
    const where = userId ? { ownerId: userId } : {};
    
    const organizers = await prisma.organizer.findMany({
      where,
      include: {
        _count: {
          select: { events: true }
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json({ organizers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching organizers:', error);
    return NextResponse.json({ error: 'Failed to fetch organizers' }, { status: 500 });
  }
}

// POST /api/organizers - Create a new organizer
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const parsed = OrganizerCreateSchema.parse(body);
    
    // Check if slug already exists
    const existingOrganizer = await prisma.organizer.findUnique({
      where: { slug: parsed.slug }
    });
    
    if (existingOrganizer) {
      return NextResponse.json(
        { error: 'An organizer with this slug already exists' },
        { status: 409 }
      );
    }
    
    // Create organizer
    const organizer = await prisma.organizer.create({
      data: {
        name: parsed.name,
        slug: parsed.slug,
        bio: parsed.bio || null,
        website: parsed.website || null,
        contactEmail: parsed.contactEmail || null,
        ownerId: session.user.id,
        verified: false
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    
    return NextResponse.json({ organizer }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating organizer:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || 'Failed to create organizer' },
      { status: 500 }
    );
  }
}
