import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { venue: true, organizer: true } });
  if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ event });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { EventCreateSchema } = await import('@/lib/validators');
  const parsed = EventCreateSchema.partial().parse(body);
  const event = await prisma.event.update({ where: { id }, data: {
    ...('title' in parsed && { title: parsed.title }),
    ...('category' in parsed && { category: parsed.category }),
    ...('tags' in parsed && { tags: parsed.tags!.join(',') }),
    ...('description' in parsed && { description: parsed.description }),
    ...('startTs' in parsed && { startTs: new Date(parsed.startTs as any) }),
    ...('endTs' in parsed && { endTs: new Date(parsed.endTs as any) }),
    ...('priceNok' in parsed && { priceNok: parsed.priceNok! }),
    ...('isFree' in parsed && { isFree: parsed.isFree! }),
    ...('imageUrls' in parsed && { imageUrls: parsed.imageUrls!.join(',') }),
    ...('language' in parsed && { language: parsed.language! }),
    ...('audience' in parsed && { audience: parsed.audience!.join(',') }),
    ...('ticketsUrl' in parsed && { ticketsUrl: parsed.ticketsUrl })
  }});
  return NextResponse.json({ event });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
