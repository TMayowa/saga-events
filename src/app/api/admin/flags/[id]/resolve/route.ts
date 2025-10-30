import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Check admin permissions
    await requireRole('admin');
    
    const { id } = await params;

    // Update flag status
    const flag = await prisma.flag.update({
      where: { id },
      data: {
        status: 'resolved',
        resolvedAt: new Date(),
      },
    });

    return NextResponse.json({ 
      success: true, 
      flag,
      message: 'Flag resolved successfully' 
    });
  } catch (error) {
    console.error('Error resolving flag:', error);
    
    // Handle RBAC errors
    if (error instanceof Error) {
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Insufficient permissions') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }
    
    return NextResponse.json({ error: 'Failed to resolve flag' }, { status: 500 });
  }
}
