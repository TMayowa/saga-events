import { prisma } from '@/lib/db';

type AnalyticsEventType = 'query' | 'suggestion' | 'event_click' | 'hold_created';

interface TrackEventParams {
  userId?: string;
  sessionId?: string;
  eventType: AnalyticsEventType;
  eventId?: string;
  query?: string;
  metadata?: Record<string, any>;
}

/**
 * Track an analytics event
 */
export async function trackEvent({
  userId,
  sessionId,
  eventType,
  eventId,
  query,
  metadata,
}: TrackEventParams) {
  try {
    await prisma.analyticsEvent.create({
      data: {
        userId,
        sessionId,
        eventType,
        eventId,
        query,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  } catch (error) {
    // Don't throw - analytics failures shouldn't break user experience
    console.error('[Analytics] Failed to track event:', error);
  }
}

/**
 * Track a user query to the AI assistant
 */
export async function trackQuery(params: {
  userId?: string;
  sessionId?: string;
  query: string;
  metadata?: Record<string, any>;
}) {
  return trackEvent({
    ...params,
    eventType: 'query',
  });
}

/**
 * Track when events are suggested to a user
 */
export async function trackSuggestion(params: {
  userId?: string;
  sessionId?: string;
  eventId: string;
  metadata?: Record<string, any>;
}) {
  return trackEvent({
    ...params,
    eventType: 'suggestion',
  });
}

/**
 * Track when a user clicks on an event
 */
export async function trackEventClick(params: {
  userId?: string;
  sessionId?: string;
  eventId: string;
  metadata?: Record<string, any>;
}) {
  return trackEvent({
    ...params,
    eventType: 'event_click',
  });
}

/**
 * Track when a calendar hold is created
 */
export async function trackHoldCreated(params: {
  userId?: string;
  sessionId?: string;
  eventId: string;
  metadata?: Record<string, any>;
}) {
  return trackEvent({
    ...params,
    eventType: 'hold_created',
  });
}

/**
 * Get analytics insights for a user
 */
export async function getUserAnalytics(userId: string, days: number = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const events = await prisma.analyticsEvent.findMany({
    where: {
      userId,
      createdAt: { gte: since },
    },
    orderBy: { createdAt: 'desc' },
  });

  return {
    totalQueries: events.filter((e) => e.eventType === 'query').length,
    totalSuggestions: events.filter((e) => e.eventType === 'suggestion').length,
    totalClicks: events.filter((e) => e.eventType === 'event_click').length,
    totalHolds: events.filter((e) => e.eventType === 'hold_created').length,
    recentEvents: events.slice(0, 50),
  };
}

/**
 * Get top events by engagement
 */
export async function getTopEvents(days: number = 30, limit: number = 10) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const events = await prisma.analyticsEvent.findMany({
    where: {
      eventType: { in: ['suggestion', 'event_click', 'hold_created'] },
      eventId: { not: null },
      createdAt: { gte: since },
    },
    select: {
      eventId: true,
      eventType: true,
    },
  });

  // Count interactions per event
  const eventCounts = new Map<string, { suggestions: number; clicks: number; holds: number }>();

  for (const event of events) {
    if (!event.eventId) continue;

    const counts = eventCounts.get(event.eventId) || { suggestions: 0, clicks: 0, holds: 0 };

    if (event.eventType === 'suggestion') counts.suggestions++;
    else if (event.eventType === 'event_click') counts.clicks++;
    else if (event.eventType === 'hold_created') counts.holds++;

    eventCounts.set(event.eventId, counts);
  }

  // Sort by total engagement
  const sorted = Array.from(eventCounts.entries())
    .map(([eventId, counts]) => ({
      eventId,
      ...counts,
      total: counts.suggestions + counts.clicks * 2 + counts.holds * 3, // Weighted score
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);

  return sorted;
}
