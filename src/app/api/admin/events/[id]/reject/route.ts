import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await requireRole('admin');
  
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const { id } = await params;

  try {
    await prisma.event.update({
      where: { id },
      data: { status: 'rejected' },
    });

    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin`);
  } catch (error) {
    console.error('Error rejecting event:', error);
    return NextResponse.json({ error: 'Failed to reject event' }, { status: 500 });
  }
}
