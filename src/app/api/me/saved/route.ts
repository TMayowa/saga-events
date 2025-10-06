import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
const DEMO_USER_EMAIL = 'demo@saga.app';

export async function GET() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  const saved = await prisma.save.findMany({ where: { userId: user?.id }, include: { event: { include: { venue: true } } } });
  return NextResponse.json({ saved });
}
