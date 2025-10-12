import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';
import { z } from 'zod';

const updateUserSchema = z.object({
  role: z.enum(['attendee', 'organizer', 'admin']),
});

/**
 * PUT /api/admin/users/[id]
 * Update user role
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require admin role
    const { user: admin } = await requireRole('admin');
    const { id } = await params;

    // Parse request body
    const body = await req.json();
    const { role } = updateUserSchema.parse(body);

    // Fetch user
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent admin from demoting themselves
    if (user.id === admin.id && role !== 'admin') {
      return NextResponse.json(
        { error: 'Cannot change your own admin role' },
        { status: 400 }
      );
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        suspendedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log audit
    await logAudit({
      actorId: admin.id,
      actorEmail: admin.email || undefined,
      action: AuditAction.USER_ROLE_CHANGED,
      entityType: 'user',
      entityId: user.id,
      metadata: {
        oldRole: user.role,
        newRole: role,
        userId: user.id,
        userEmail: user.email,
      },
      req,
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error: any) {
    console.error('Error updating user:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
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
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
