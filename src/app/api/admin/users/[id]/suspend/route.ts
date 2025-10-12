import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';

/**
 * POST /api/admin/users/[id]/suspend
 * Suspend a user account
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require admin role
    const { user: admin } = await requireRole('admin');
    const { id } = await params;

    // Fetch user
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, suspendedAt: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    if (user.suspendedAt) {
      return NextResponse.json(
        { error: 'User is already suspended' },
        { status: 400 }
      );
    }

    // Prevent admin from suspending themselves
    if (user.id === admin.id) {
      return NextResponse.json(
        { error: 'Cannot suspend your own account' },
        { status: 400 }
      );
    }

    // Suspend user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { suspendedAt: new Date() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspendedAt: true,
      },
    });

    // Log audit
    await logAudit({
      actorId: admin.id,
      actorEmail: admin.email || undefined,
      action: AuditAction.USER_SUSPENDED,
      entityType: 'user',
      entityId: user.id,
      metadata: {
        userId: user.id,
        userEmail: user.email,
      },
      req,
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error: any) {
    console.error('Error suspending user:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to suspend user' },
      { status: 500 }
    );
  }
}
