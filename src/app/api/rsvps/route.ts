import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { userId, eventId, state } = await req.json();
  if (!userId || !eventId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  const rsvp = await prisma.rSVP.upsert({
    where: { userId_eventId: { userId, eventId } },
    update: { state },
    create: { userId, eventId, state }
  });
  return NextResponse.json({ rsvp });
}
