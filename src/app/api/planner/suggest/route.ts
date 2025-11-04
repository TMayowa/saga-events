import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { searchEvents } from '@/lib/events';
import { getSuggestions } from '@/lib/planner/rank';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      from,
      to,
      interests,
      budgetMin,
      budgetMax,
      indoorOnly,
      kidFriendly,
      lat,
      lng,
      city,
      maxResults = 5
    } = body;

    if (!from || !to) {
      return NextResponse.json(
        { error: 'Missing required fields: from, to' },
        { status: 400 }
      );
    }

    // Get user preferences if not provided
    let rankingParams = {
      interests: interests || [],
      budgetMin,
      budgetMax,
      homeLat: lat,
      homeLng: lng,
      radiusKm: 50,
      indoorOnly,
      kidFriendly
    };

    if (!interests || !lat || !lng) {
      const preference = await prisma.userPreference.findUnique({
        where: { userId: session.user.id }
      });

      if (preference) {
        rankingParams = {
          interests: interests || JSON.parse(preference.interests || '[]'),
          budgetMin: budgetMin ?? preference.budgetMin ?? undefined,
          budgetMax: budgetMax ?? preference.budgetMax ?? undefined,
          homeLat: lat ?? preference.homeLat ?? undefined,
          homeLng: lng ?? preference.homeLng ?? undefined,
          radiusKm: preference.radiusKm ?? 50,
          indoorOnly: indoorOnly ?? preference.indoorOnly ?? undefined,
          kidFriendly: kidFriendly ?? preference.kidFriendly ?? undefined
        };
      }
    }

    // Search for events
    const events = await searchEvents({
      from,
      to,
      city,
      max: 100, // Get more events for ranking
      indoorOnly: rankingParams.indoorOnly,
      minPrice: rankingParams.budgetMin,
      maxPrice: rankingParams.budgetMax
    });

    if (events.length === 0) {
      return NextResponse.json({ items: [] });
    }

    // Rank and get top suggestions
    const windowStart = new Date(from);
    const windowEnd = new Date(to);

    const suggestions = await getSuggestions(
      events,
      rankingParams,
      windowStart,
      windowEnd,
      maxResults
    );

    // Format response
    const items = suggestions.map(event => ({
      eventId: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      venue: event.venueName,
      city: event.city,
      price: event.price,
      isFree: event.isFree,
      fitScore: event.fitScore,
      reasons: event.reasons,
      imageUrl: event.imageUrl,
      outdoor: event.outdoor
    }));

    return NextResponse.json({ items });
  } catch (error: any) {
    console.error('Error getting suggestions:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get suggestions' },
      { status: 500 }
    );
  }
}
