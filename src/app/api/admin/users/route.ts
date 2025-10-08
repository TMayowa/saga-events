import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';

/**
 * GET /api/admin/users
 * List users with pagination, search, and filtering
 */
export async function GET(req: NextRequest) {
  try {
    // Require admin role
    await requireRole('admin');

    const { searchParams } = new URL(req.url);
    const take = Math.min(parseInt(searchParams.get('take') || '20'), 100);
    const cursor = searchParams.get('cursor');
    const query = searchParams.get('query');
    const role = searchParams.get('role');

    // Build where clause
    const where: any = {};

    if (query) {
      where.OR = [
        { email: { contains: query } },
        { name: { contains: query } },
      ];
    }

    if (role && ['attendee', 'organizer', 'admin'].includes(role)) {
      where.role = role;
    }

    // Fetch users
    const users = await prisma.user.findMany({
      where,
      take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        suspendedAt: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            organizers: true,
            saves: true,
            rsvps: true,
          },
        },
      },
    });

    const hasMore = users.length > take;
    const items = hasMore ? users.slice(0, -1) : users;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return NextResponse.json({
      users: items,
      nextCursor,
      hasMore,
    });
  } catch (error: any) {
    console.error('Error listing users:', error);
    
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list users' },
      { status: 500 }
    );
  }
}
