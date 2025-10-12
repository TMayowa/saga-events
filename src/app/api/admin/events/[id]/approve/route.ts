import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user: admin } = await requireRole('admin');
    const { id } = await params;

    // Fetch event details for audit log
    const event = await prisma.event.findUnique({
      where: { id },
      select: { id: true, title: true, status: true },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Update event status
    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        status: 'published',
        rejectionReason: null,
      },
    });

    // Log audit
    await logAudit({
      actorId: admin.id,
      actorEmail: admin.email || undefined,
      action: AuditAction.EVENT_APPROVED,
      entityType: 'event',
      entityId: event.id,
      metadata: {
        eventId: event.id,
        eventTitle: event.title,
        previousStatus: event.status,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      event: updatedEvent,
    });
  } catch (error: any) {
    console.error('Error approving event:', error);
    
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }
    
    return NextResponse.json({ error: 'Failed to approve event' }, { status: 500 });
  }
}
