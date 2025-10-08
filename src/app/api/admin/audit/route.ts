import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';

/**
 * GET /api/admin/audit
 * Query audit logs with filtering and pagination
 */
export async function GET(req: NextRequest) {
  try {
    // Require admin role
    await requireRole('admin');

    const { searchParams } = new URL(req.url);
    const take = Math.min(parseInt(searchParams.get('take') || '50'), 200);
    const cursor = searchParams.get('cursor');
    const action = searchParams.get('action');
    const actorEmail = searchParams.get('actorEmail');
    const entityType = searchParams.get('entityType');
    const entityId = searchParams.get('entityId');

    // Build where clause
    const where: any = {};

    if (action) {
      where.action = action;
    }

    if (actorEmail) {
      where.actorEmail = { contains: actorEmail };
    }

    if (entityType) {
      where.entityType = entityType;
    }

    if (entityId) {
      where.entityId = entityId;
    }

    // Fetch audit logs
    const logs = await prisma.auditLog.findMany({
      where,
      take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    const hasMore = logs.length > take;
    const items = hasMore ? logs.slice(0, -1) : logs;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    // Parse metadata JSON strings
    const logsWithParsedMetadata = items.map(log => ({
      ...log,
      metadata: log.metadata ? JSON.parse(log.metadata) : null,
    }));

    return NextResponse.json({
      logs: logsWithParsedMetadata,
      nextCursor,
      hasMore,
    });
  } catch (error: any) {
    console.error('Error fetching audit logs:', error);

    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
