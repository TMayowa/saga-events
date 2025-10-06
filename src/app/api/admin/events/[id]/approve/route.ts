import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/rbac';
import { redirect } from 'next/navigation';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await requireRole('admin');
  
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const { id } = await params;

  try {
    await prisma.event.update({
      where: { id },
      data: { status: 'published' },
    });

    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin`);
  } catch (error) {
    console.error('Error approving event:', error);
    return NextResponse.json({ error: 'Failed to approve event' }, { status: 500 });
  }
}
