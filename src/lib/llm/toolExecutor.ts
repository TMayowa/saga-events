import { ToolCall, ToolResult } from './tools';
import { getFreeWindows, hasCalendarConnected, hasWritePermission, createCalendarHold } from '../calendar/google';
import { searchEvents } from '../events';
import { getWeather } from '../weather';
import { prisma } from '../db';

export async function executeToolCalls(
  userId: string,
  toolCalls: ToolCall[]
): Promise<ToolResult[]> {
  const results: ToolResult[] = [];

  for (const toolCall of toolCalls) {
    try {
      let result: any;

      switch (toolCall.name) {
        case 'get_free_windows':
          result = await executeFreeWindows(userId, toolCall.parameters);
          break;

        case 'list_events':
          result = await executeListEvents(toolCall.parameters);
          break;

        case 'get_weather':
          result = await executeGetWeather(toolCall.parameters);
          break;

        case 'save_event':
          result = await executeSaveEvent(userId, toolCall.parameters);
          break;

        case 'bookmark_event':
          result = await executeBookmarkEvent(userId, toolCall.parameters);
          break;

        case 'create_hold':
          result = await executeCreateHold(userId, toolCall.parameters);
          break;

        default:
          throw new Error(`Unknown tool: ${toolCall.name}`);
      }

      results.push({
        id: toolCall.id,
        result
      });
    } catch (error: any) {
      results.push({
        id: toolCall.id,
        result: null,
        error: error.message
      });
    }
  }

  return results;
}

async function executeFreeWindows(userId: string, params: any) {
  const { from, to } = params;

  // Check if user has calendar connected
  const hasCalendar = await hasCalendarConnected(userId);
  if (!hasCalendar) {
    return {
      error: 'Calendar not connected',
      message: 'Please connect your Google Calendar first'
    };
  }

  const freeWindows = await getFreeWindows(userId, from, to);

  return {
    free: freeWindows,
    message: `Found ${freeWindows.length} free time windows`
  };
}

async function executeListEvents(params: any) {
  const { from, to, tags, max = 50, city, category, maxPrice } = params;

  try {
    const events = await searchEvents({
      from: from || new Date().toISOString(), // Default to now
      to,
      tags,
      max,
      city: city || 'Oslo', // Default to Oslo
      category,
      maxPrice
    });

    if (events.length === 0) {
      return {
        events: [],
        count: 0,
        message: 'No events found matching your criteria. Try adjusting the date range or location.'
      };
    }

    return {
      events: events.map(e => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        venue: e.venueName,
        city: e.city,
        price: e.price,
        isFree: e.isFree,
        category: e.category,
        outdoor: e.outdoor,
        description: e.description.substring(0, 200) // Truncate for LLM
      })),
      count: events.length,
      message: `Found ${events.length} events`
    };
  } catch (error: any) {
    console.error('[Tool Executor] Event search failed:', error);
    throw new Error(`Event search failed: ${error.message}`);
  }
}

async function executeGetWeather(params: any) {
  const { lat, lng, from, to } = params;

  const weather = await getWeather(lat, lng, from, to);

  // Summarize weather for LLM
  const avgPrecipProb = weather.hours.reduce((sum, h) => sum + h.precipProb, 0) / weather.hours.length;
  const avgTemp = weather.hours.reduce((sum, h) => sum + h.tempC, 0) / weather.hours.length;

  return {
    summary: {
      avgPrecipProbability: Math.round(avgPrecipProb * 100),
      avgTemperature: Math.round(avgTemp),
      isLikelyToRain: avgPrecipProb >= 0.6,
      conditions: avgPrecipProb >= 0.6 ? 'rainy' : avgPrecipProb >= 0.3 ? 'mixed' : 'clear'
    },
    hours: weather.hours.length,
    message: `${Math.round(avgPrecipProb * 100)}% chance of rain, ${Math.round(avgTemp)}°C average`
  };
}

async function executeSaveEvent(userId: string, params: any) {
  const { eventId, status = 'interested' } = params;

  try {
    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, title: true }
    });

    if (!event) {
      return {
        error: 'Event not found',
        message: `Event with ID ${eventId} does not exist`
      };
    }

    // Create or update RSVP
    const rsvp = await prisma.rSVP.upsert({
      where: {
        userId_eventId: {
          userId,
          eventId
        }
      },
      create: {
        userId,
        eventId,
        state: status
      },
      update: {
        state: status
      }
    });

    return {
      success: true,
      eventId,
      eventTitle: event.title,
      status,
      message: `Saved "${event.title}" as ${status}`
    };
  } catch (error: any) {
    console.error('[Tool Executor] Save event failed:', error);
    throw new Error(`Failed to save event: ${error.message}`);
  }
}

async function executeCreateHold(userId: string, params: any) {
  const { eventId, start, end, title, notes } = params;

  // Check if calendar is connected
  const hasCalendar = await hasCalendarConnected(userId);
  if (!hasCalendar) {
    return {
      error: 'Calendar not connected',
      message: 'Please connect your Google Calendar first'
    };
  }

  // Check if user has granted write permission
  const hasWrite = await hasWritePermission(userId);
  if (!hasWrite) {
    return {
      error: 'Calendar write permission not granted',
      message: 'Please enable calendar write permission in your preferences'
    };
  }

  // Create calendar hold
  const result = await createCalendarHold(userId, start, end, title, notes);

  // Auto-save event to My Events as "going"
  if (eventId) {
    try {
      console.log('[Tool Executor] Auto-saving event to RSVP:', { userId, eventId, state: 'going' });
      const rsvp = await prisma.rSVP.upsert({
        where: {
          userId_eventId: { userId, eventId }
        },
        create: {
          userId,
          eventId,
          state: 'going'
        },
        update: {
          state: 'going'
        }
      });
      console.log('[Tool Executor] RSVP saved successfully:', rsvp);
    } catch (error) {
      console.error('[Tool Executor] Failed to auto-save event:', error);
      // Don't fail the whole operation if save fails
    }
  } else {
    console.warn('[Tool Executor] No eventId provided, skipping RSVP auto-save');
  }

  return {
    id: result.id,
    status: result.status,
    message: `Created hold: "${title}" and added to My Events`
  };
}

async function executeBookmarkEvent(userId: string, params: any) {
  const { eventId } = params;

  try {
    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, title: true }
    });

    if (!event) {
      return {
        error: 'Event not found',
        message: `Event with ID ${eventId} does not exist`
      };
    }

    // Create bookmark in Save table
    await prisma.save.upsert({
      where: {
        userId_eventId: {
          userId,
          eventId
        }
      },
      create: {
        userId,
        eventId
      },
      update: {} // No-op if already exists
    });

    return {
      success: true,
      eventId,
      eventTitle: event.title,
      message: `Bookmarked "${event.title}" to Saved Events`
    };
  } catch (error: any) {
    console.error('[Tool Executor] Bookmark event failed:', error);
    throw new Error(`Failed to bookmark event: ${error.message}`);
  }
}
