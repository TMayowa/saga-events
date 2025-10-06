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
    await prisma.flag.update({
      where: { id },
      data: {
        status: 'resolved',
        resolvedAt: new Date(),
      },
    });

    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin`);
  } catch (error) {
    console.error('Error resolving flag:', error);
    return NextResponse.json({ error: 'Failed to resolve flag' }, { status: 500 });
  }
}
