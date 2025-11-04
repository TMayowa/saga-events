import { prisma } from './db';

// Keywords that suggest an event is outdoor
const OUTDOOR_KEYWORDS = [
  'outdoor', 'park', 'hiking', 'trail', 'mountain', 'beach', 'lake',
  'camping', 'festival', 'market', 'street', 'garden', 'fjord',
  'ski', 'snow', 'nature', 'wildlife', 'forest', 'river'
];

// Detect if event is outdoor based on title, description, tags, and venue
export function isEventOutdoor(event: {
  title: string;
  description: string;
  tags: string;
  venueName: string;
  isOutdoorOverride?: boolean | null;
}): boolean {
  // Check for admin override first
  if (event.isOutdoorOverride !== null && event.isOutdoorOverride !== undefined) {
    return event.isOutdoorOverride;
  }

  const searchText = [
    event.title,
    event.description,
    event.tags,
    event.venueName
  ].join(' ').toLowerCase();

  return OUTDOOR_KEYWORDS.some(keyword => searchText.includes(keyword));
}

export interface EventSearchParams {
  from?: string;
  to?: string;
  tags?: string[];
  max?: number;
  city?: string;
  category?: string;
  free?: boolean;
  minPrice?: number;
  maxPrice?: number;
  outdoorOnly?: boolean;
  indoorOnly?: boolean;
}

export interface EventSearchResult {
  id: string;
  title: string;
  start: string;
  end: string;
  venue: string;
  venueName: string;
  city: string;
  lat: number;
  lng: number;
  price: number;
  isFree: boolean;
  tags: string[];
  category: string;
  outdoor: boolean;
  imageUrl: string;
  description: string;
  ticketsUrl?: string;
  lastUpdated: string;
}

// Search events with planner-friendly filters
export async function searchEvents(params: EventSearchParams): Promise<EventSearchResult[]> {
  const {
    from,
    to,
    tags,
    max = 50,
    city,
    category,
    free,
    minPrice,
    maxPrice,
    outdoorOnly,
    indoorOnly
  } = params;

  const where: any = {
    status: 'published',
    deletedAt: null
  };

  // Date range filters
  if (from) {
    where.startTs = { gte: new Date(from) };
  }
  if (to) {
    if (where.startTs) {
      where.startTs = { ...where.startTs, lte: new Date(to) };
    } else {
      where.startTs = { lte: new Date(to) };
    }
  }

  // Location filters
  if (city) {
    where.venue = { city };
  }

  // Category filter
  if (category) {
    where.category = category;
  }

  // Price filters
  if (free !== undefined) {
    where.isFree = free;
  }
  if (minPrice !== undefined) {
    where.priceNok = { gte: minPrice };
  }
  if (maxPrice !== undefined) {
    if (where.priceNok) {
      where.priceNok = { ...where.priceNok, lte: maxPrice };
    } else {
      where.priceNok = { lte: maxPrice };
    }
  }

  // Tags filter (OR condition)
  if (tags && tags.length > 0) {
    where.OR = tags.map(tag => ({
      tags: { contains: tag }
    }));
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      venue: true,
      organizer: true
    },
    orderBy: [
      { startTs: 'asc' }
    ],
    take: max
  });

  // Map to search result format and detect outdoor
  let results = events.map(event => {
    const outdoor = isEventOutdoor({
      title: event.title,
      description: event.description,
      tags: event.tags,
      venueName: event.venue.name,
      isOutdoorOverride: event.isOutdoorOverride
    });

    return {
      id: event.id,
      title: event.title,
      start: event.startTs.toISOString(),
      end: event.endTs.toISOString(),
      venue: event.venue.address,
      venueName: event.venue.name,
      city: event.venue.city,
      lat: event.venue.lat,
      lng: event.venue.lng,
      price: event.priceNok,
      isFree: event.isFree,
      tags: event.tags.split(',').map(t => t.trim()),
      category: event.category,
      outdoor,
      imageUrl: event.imageUrls.split(',')[0],
      description: event.description,
      ticketsUrl: event.ticketsUrl || undefined,
      lastUpdated: event.updatedAt.toISOString()
    };
  });

  // Apply outdoor/indoor filter after detection
  if (outdoorOnly) {
    results = results.filter(e => e.outdoor);
  }
  if (indoorOnly) {
    results = results.filter(e => !e.outdoor);
  }

  return results;
}

// Get event by ID with outdoor detection
export async function getEventById(id: string): Promise<EventSearchResult | null> {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      venue: true,
      organizer: true
    }
  });

  if (!event || event.deletedAt) {
    return null;
  }

  const outdoor = isEventOutdoor({
    title: event.title,
    description: event.description,
    tags: event.tags,
    venueName: event.venue.name,
    isOutdoorOverride: event.isOutdoorOverride
  });

  return {
    id: event.id,
    title: event.title,
    start: event.startTs.toISOString(),
    end: event.endTs.toISOString(),
    venue: event.venue.address,
    venueName: event.venue.name,
    city: event.venue.city,
    lat: event.venue.lat,
    lng: event.venue.lng,
    price: event.priceNok,
    isFree: event.isFree,
    tags: event.tags.split(',').map(t => t.trim()),
    category: event.category,
    outdoor,
    imageUrl: event.imageUrls.split(',')[0],
    description: event.description,
    ticketsUrl: event.ticketsUrl || undefined,
    lastUpdated: event.updatedAt.toISOString()
  };
}
