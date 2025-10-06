import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
const DEMO_USER_EMAIL = 'demo@saga.app';

export async function GET() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  const rsvps = await prisma.rSVP.findMany({ where: { userId: user?.id }, include: { event: { include: { venue: true } } }, orderBy: { event: { startTs: 'asc' } } });
  return NextResponse.json({ rsvps });
}
