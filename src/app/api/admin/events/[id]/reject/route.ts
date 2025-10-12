import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';
import { z } from 'zod';

const rejectSchema = z.object({
  reason: z.string().optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user: admin } = await requireRole('admin');
    const { id } = await params;

    // Parse optional rejection reason from body
    let rejectionReason: string | undefined;
    try {
      const body = await req.json();
      const parsed = rejectSchema.parse(body);
      rejectionReason = parsed.reason;
    } catch (e) {
      // If no body or invalid, just proceed without reason
    }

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
        status: 'rejected',
        rejectionReason,
      },
    });

    // Log audit
    await logAudit({
      actorId: admin.id,
      actorEmail: admin.email || undefined,
      action: AuditAction.EVENT_REJECTED,
      entityType: 'event',
      entityId: event.id,
      metadata: {
        eventId: event.id,
        eventTitle: event.title,
        previousStatus: event.status,
        rejectionReason,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      event: updatedEvent,
    });
  } catch (error: any) {
    console.error('Error rejecting event:', error);
    
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }
    
    return NextResponse.json({ error: 'Failed to reject event' }, { status: 500 });
  }
}
