import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await prisma.event.findUnique({ where: { id }, include: { venue: true } });
  if (!e) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const dt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Saga//EN\nBEGIN:VEVENT\nUID:${e.id}@saga\nDTSTAMP:${dt(new Date())}\nDTSTART:${dt(e.startTs)}\nDTEND:${dt(e.endTs)}\nSUMMARY:${e.title}\nLOCATION:${e.venue.name} ${e.venue.address}\nDESCRIPTION:${e.description}\nEND:VEVENT\nEND:VCALENDAR`;
  return new NextResponse(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${e.title}.ics"` } });
}
