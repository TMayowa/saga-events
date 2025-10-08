import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { logAudit, AuditAction } from '@/lib/audit';
import { z } from 'zod';

const bulkApproveSchema = z.object({
  ids: z.array(z.string()).min(1).max(50), // Max 50 events at once
});

/**
 * POST /api/admin/events/bulk-approve
 * Approve multiple events at once
 */
export async function POST(req: NextRequest) {
  try {
    // Require admin role
    const { user: admin } = await requireRole('admin');

    // Parse request body
    const body = await req.json();
    const { ids } = bulkApproveSchema.parse(body);

    // Use transaction for all-or-nothing operation
    const results = await prisma.$transaction(async (tx) => {
      // Fetch all events
      const events = await tx.event.findMany({
        where: { id: { in: ids } },
        select: { id: true, title: true, status: true },
      });

      if (events.length !== ids.length) {
        throw new Error('Some events not found');
      }

      // Update all events to published
      await tx.event.updateMany({
        where: { id: { in: ids } },
        data: {
          status: 'published',
          rejectionReason: null,
        },
      });

      // Create audit logs for each event
      for (const event of events) {
        await logAudit({
          actorId: admin.id,
          actorEmail: admin.email || undefined,
          action: AuditAction.EVENT_BULK_APPROVED,
          entityType: 'event',
          entityId: event.id,
          metadata: {
            eventId: event.id,
            eventTitle: event.title,
            previousStatus: event.status,
            bulkOperation: true,
            totalCount: ids.length,
          },
          req,
        });
      }

      return events;
    });

    return NextResponse.json({
      success: true,
      count: results.length,
      events: results,
    });
  } catch (error: any) {
    console.error('Error bulk approving events:', error);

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

    if (error.message === 'Some events not found') {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to bulk approve events' },
      { status: 500 }
    );
  }
}
