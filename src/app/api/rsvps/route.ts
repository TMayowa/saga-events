import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, eventId, state } = body;
    
    console.log('[RSVP API] Request received:', { userId, eventId, state });
    
    if (!userId || !eventId) {
      console.error('[RSVP API] Missing fields:', { userId, eventId });
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    
    // Check if event exists
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      console.error('[RSVP API] Event not found:', eventId);
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    
    // Check if user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      console.error('[RSVP API] User not found:', userId);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    console.log('[RSVP API] Creating/updating RSVP...');
    const rsvp = await prisma.rSVP.upsert({
      where: { userId_eventId: { userId, eventId } },
      update: { state },
      create: { userId, eventId, state }
    });
    
    console.log('[RSVP API] RSVP saved successfully:', rsvp);
    return NextResponse.json({ rsvp });
  } catch (error: any) {
    console.error('[RSVP API] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
