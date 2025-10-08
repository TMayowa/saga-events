import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireOrgRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';
import { z } from 'zod';
import type { OrgRole } from '@prisma/client';

const updateMemberSchema = z.object({
  role: z.enum(['owner', 'admin', 'editor', 'viewer', 'support']),
});

/**
 * PUT /api/organizers/[slug]/members/[userId]
 * Update member role
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; userId: string }> }
) {
  try {
    const { slug, userId } = await params;
    
    // Require admin or owner role
    const { user: actor } = await requireOrgRole(slug, ['admin', 'owner']);

    // Parse request body
    const body = await req.json();
    const { role } = updateMemberSchema.parse(body);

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

    // Get existing membership
    const existingMembership = await prisma.membership.findUnique({
      where: {
        userId_organizerId: {
          userId,
          organizerId: organizer.id,
        },
      },
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
      },
    });

    if (!existingMembership) {
      return NextResponse.json(
        { error: 'Membership not found' },
        { status: 404 }
      );
    }

    // Update membership
    const updatedMembership = await prisma.membership.update({
      where: {
        userId_organizerId: {
          userId,
          organizerId: organizer.id,
        },
      },
      data: { role: role as OrgRole },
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
      action: AuditAction.MEMBER_ROLE_CHANGED,
      entityType: 'membership',
      entityId: existingMembership.id,
      metadata: {
        organizerId: organizer.id,
        organizerName: organizer.name,
        userId: existingMembership.user.id,
        userEmail: existingMembership.user.email,
        userName: existingMembership.user.name,
        oldRole: existingMembership.role,
        newRole: role,
      },
      req,
    });

    return NextResponse.json({ membership: updatedMembership });
  } catch (error: any) {
    console.error('Error updating member:', error);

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
      { error: 'Failed to update member' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/organizers/[slug]/members/[userId]
 * Remove member from organization
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; userId: string }> }
) {
  try {
    const { slug, userId } = await params;
    
    // Require admin or owner role
    const { user: actor } = await requireOrgRole(slug, ['admin', 'owner']);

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

    // Get existing membership
    const existingMembership = await prisma.membership.findUnique({
      where: {
        userId_organizerId: {
          userId,
          organizerId: organizer.id,
        },
      },
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
      },
    });

    if (!existingMembership) {
      return NextResponse.json(
        { error: 'Membership not found' },
        { status: 404 }
      );
    }

    // Prevent removing the last owner
    if (existingMembership.role === 'owner') {
      const ownerCount = await prisma.membership.count({
        where: {
          organizerId: organizer.id,
          role: 'owner',
        },
      });

      if (ownerCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot remove the last owner' },
          { status: 400 }
        );
      }
    }

    // Delete membership
    await prisma.membership.delete({
      where: {
        userId_organizerId: {
          userId,
          organizerId: organizer.id,
        },
      },
    });

    // Log audit
    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email || undefined,
      action: AuditAction.MEMBER_REMOVED,
      entityType: 'membership',
      entityId: existingMembership.id,
      metadata: {
        organizerId: organizer.id,
        organizerName: organizer.name,
        userId: existingMembership.user.id,
        userEmail: existingMembership.user.email,
        userName: existingMembership.user.name,
        role: existingMembership.role,
      },
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error removing member:', error);

    if (error.message?.includes('permissions') || error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to remove member' },
      { status: 500 }
    );
  }
}
