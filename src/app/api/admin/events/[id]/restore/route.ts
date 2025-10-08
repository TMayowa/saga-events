import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';

/**
 * POST /api/admin/events/[id]/restore
 * Restore a soft-deleted event
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require admin role
    const { user: admin } = await requireRole('admin');
    const { id } = await params;

    // Fetch event
    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        deletedAt: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (!event.deletedAt) {
      return NextResponse.json(
        { error: 'Event is not deleted' },
        { status: 400 }
      );
    }

    // Restore event
    const restoredEvent = await prisma.event.update({
      where: { id },
      data: { deletedAt: null },
      select: {
        id: true,
        title: true,
        status: true,
        deletedAt: true,
      },
    });

    // Log audit
    await logAudit({
      actorId: admin.id,
      actorEmail: admin.email || undefined,
      action: AuditAction.EVENT_RESTORED,
      entityType: 'event',
      entityId: event.id,
      metadata: {
        eventId: event.id,
        eventTitle: event.title,
      },
      req,
    });

    return NextResponse.json({ event: restoredEvent });
  } catch (error: any) {
    console.error('Error restoring event:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to restore event' },
      { status: 500 }
    );
  }
}
