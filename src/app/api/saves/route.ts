import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { userId, eventId, saved } = await req.json();
  if (!userId || !eventId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  if (saved) {
    const s = await prisma.save.upsert({ where: { userId_eventId: { userId, eventId } }, update: {}, create: { userId, eventId } });
    return NextResponse.json({ saved: true, save: s });
  } else {
    await prisma.save.delete({ where: { userId_eventId: { userId, eventId } } });
    return NextResponse.json({ saved: false });
  }
}
