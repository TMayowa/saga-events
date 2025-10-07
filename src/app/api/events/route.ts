import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { EventsQuerySchema } from '@/lib/validators';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const input = Object.fromEntries(searchParams.entries());
  const parsed = EventsQuerySchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { city, q, category, free, dateFrom, dateTo } = parsed.data;

  const where: any = { status: 'published' }; // Only show published events to public
  if (city) where.venue = { city };
  if (category) where.category = category;
  if (free === 'true') where.isFree = true;
  if (q) where.title = { contains: q, mode: 'insensitive' };
  if (dateFrom || dateTo) where.startTs = { gte: dateFrom ? new Date(dateFrom) : undefined, lte: dateTo ? new Date(dateTo) : undefined };

  const events = await prisma.event.findMany({ where, include: { venue: true, organizer: true }, orderBy: [{ startTs: 'asc' }] });
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { EventCreateSchema } = await import('@/lib/validators');
    const parsed = EventCreateSchema.parse(body);

    // Find existing venue or create new one
    let venue = await prisma.venue.findFirst({
      where: { address: parsed.venue.address, city: parsed.venue.city }
    });
    
    if (!venue) {
      venue = await prisma.venue.create({
        data: { ...parsed.venue, images: '' }
      });
    }

    const organizer = await prisma.organizer.findUnique({ where: { slug: parsed.organizerSlug } });
    if (!organizer) return NextResponse.json({ error: 'Organizer not found' }, { status: 404 });

    const event = await prisma.event.create({ data: {
      title: parsed.title,
      category: parsed.category,
      tags: parsed.tags.join(','),
      description: parsed.description,
      startTs: new Date(parsed.startTs as any),
      endTs: new Date(parsed.endTs as any),
      priceNok: parsed.priceNok,
      isFree: parsed.isFree,
      imageUrls: parsed.imageUrls.join(','),
      language: parsed.language,
      audience: parsed.audience.join(','),
      ticketsUrl: parsed.ticketsUrl,
      status: 'published', // Auto-publish for now (can add moderation later)
      organizerId: organizer.id,
      venueId: venue.id
    }});

    return NextResponse.json({ event }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 400 });
  }
}
