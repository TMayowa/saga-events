import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, eventId, saved } = body;
    
    console.log('[Save API] Request received:', { userId, eventId, saved });
    
    if (!userId || !eventId) {
      console.error('[Save API] Missing fields:', { userId, eventId });
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    
    // Check if event exists
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      console.error('[Save API] Event not found:', eventId);
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    
    // Check if user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      console.error('[Save API] User not found:', userId);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    if (saved) {
      console.log('[Save API] Creating/updating save...');
      const s = await prisma.save.upsert({ 
        where: { userId_eventId: { userId, eventId } }, 
        update: {}, 
        create: { userId, eventId } 
      });
      console.log('[Save API] Save created successfully:', s);
      return NextResponse.json({ saved: true, save: s });
    } else {
      console.log('[Save API] Deleting save...');
      await prisma.save.delete({ where: { userId_eventId: { userId, eventId } } });
      console.log('[Save API] Save deleted successfully');
      return NextResponse.json({ saved: false });
    }
  } catch (error: any) {
    console.error('[Save API] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
