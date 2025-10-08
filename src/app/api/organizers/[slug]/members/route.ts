import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireOrgRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';
import { z } from 'zod';
import type { OrgRole } from '@prisma/client';

const addMemberSchema = z.object({
  userId: z.string(),
  role: z.enum(['owner', 'admin', 'editor', 'viewer', 'support']),
});

/**
 * GET /api/organizers/[slug]/members
 * List organization members
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // Require at least viewer role
    await requireOrgRole(slug, ['viewer', 'editor', 'admin', 'owner', 'support']);

    // Get organizer
    const organizer = await prisma.organizer.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!organizer) {
      return NextResponse.json(
        { error: 'Organizer not found' },
        { status: 404 }
      );
    }

    // Fetch members
    const members = await prisma.membership.findMany({
      where: { organizerId: organizer.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ members });
  } catch (error: any) {
    console.error('Error listing members:', error);

    if (error.message?.includes('permissions') || error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list members' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/organizers/[slug]/members
 * Add a member to organization
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // Require admin or owner role
    const { user: actor } = await requireOrgRole(slug, ['admin', 'owner']);

    // Parse request body
    const body = await req.json();
    const { userId, role } = addMemberSchema.parse(body);

    // Get organizer
    const organizer = await prisma.organizer.findUnique({
      where: { slug },
      select: { id: true, name: true },
    });

    if (!organizer) {
      return NextResponse.json(
        { error: 'Organizer not found' },
        { status: 404 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if membership already exists
    const existing = await prisma.membership.findUnique({
      where: {
        userId_organizerId: {
          userId,
          organizerId: organizer.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'User is already a member' },
        { status: 400 }
      );
    }

    // Create membership
    const membership = await prisma.membership.create({
      data: {
        userId,
        organizerId: organizer.id,
        role: role as OrgRole,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
      },
    });

    // Log audit
    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email || undefined,
      action: AuditAction.MEMBER_ADDED,
      entityType: 'membership',
      entityId: membership.id,
      metadata: {
        organizerId: organizer.id,
        organizerName: organizer.name,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        role,
      },
      req,
    });

    return NextResponse.json({ membership }, { status: 201 });
  } catch (error: any) {
    console.error('Error adding member:', error);

    if (error.message?.includes('permissions') || error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to add member' },
      { status: 500 }
    );
  }
}
