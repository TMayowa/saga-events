import { NextResponse } from 'next/server';
import { searchEvents } from '@/lib/events';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // Parse query parameters
    const params = {
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      tags: searchParams.get('tags')?.split(',').filter(Boolean) || undefined,
      max: searchParams.get('max') ? parseInt(searchParams.get('max')!) : undefined,
      city: searchParams.get('city') || undefined,
      category: searchParams.get('category') || undefined,
      free: searchParams.get('free') === 'true' ? true : undefined,
      minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      outdoorOnly: searchParams.get('outdoorOnly') === 'true' ? true : undefined,
      indoorOnly: searchParams.get('indoorOnly') === 'true' ? true : undefined
    };

    const events = await searchEvents(params);

    return NextResponse.json({ events });
  } catch (error: any) {
    console.error('Error searching events:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to search events' },
      { status: 500 }
    );
  }
}
