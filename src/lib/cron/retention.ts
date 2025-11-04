import { prisma } from '@/lib/prisma';
import { rankEvents } from '@/lib/planner/rank';
import { sendEmail, generateWeekendPicksEmail, generateDailyGlanceEmail } from '@/lib/notifications/email';

/**
 * Friday Weekend Picks - Run every Friday at 2pm
 * Suggests 3-5 weekend events to each user based on their preferences
 */
export async function sendWeekendPicks() {
  console.log('[Cron] Running Friday Weekend Picks...');

  try {
    // Get all active users with email notifications enabled
    const users = await prisma.user.findMany({
      where: { email: { not: null } },
      include: {
        preferences: true,
        calendarAccounts: true,
      },
    });

    console.log(`[Cron] Processing ${users.length} users for weekend picks`);

    // Get weekend date range (Saturday and Sunday)
    const now = new Date();
    const friday = new Date(now);
    friday.setDate(now.getDate() + ((6 - now.getDay()) % 7)); // Next Saturday
    const saturday = new Date(friday);
    saturday.setHours(0, 0, 0, 0);
    const sunday = new Date(saturday);
    sunday.setDate(saturday.getDate() + 1);
    sunday.setHours(23, 59, 59, 999);

    // Get weekend events
    const events = await prisma.event.findMany({
      where: {
        startTime: {
          gte: saturday,
          lte: sunday,
        },
      },
      include: {
        venue: true,
        categories: true,
      },
    });

    console.log(`[Cron] Found ${events.length} events for the weekend`);

    for (const user of users) {
      if (!user.email) continue;

      try {
        // Transform events to match ranking format
        const formattedEvents = events.map((event) => ({
          id: event.id,
          title: event.title,
          startTime: event.startTime,
          endTime: event.endTime,
          venueName: event.venue.name,
          venueCity: event.venue.city,
          venueLatitude: event.venue.latitude,
          venueLongitude: event.venue.longitude,
          priceAmount: event.priceAmount,
          categories: event.categories.map((c) => c.name),
          isOutdoor: event.isOutdoorOverride ?? false,
          popularity: event.popularity || 0,
          createdAt: event.createdAt,
        }));

        // Rank events for this user
        const rankedEvents = await rankEvents({
          events: formattedEvents,
          userPreferences: user.preferences
            ? {
                interests: user.preferences.interests,
                maxBudget: user.preferences.maxBudget ?? undefined,
                radiusKm: user.preferences.radiusKm ?? undefined,
                kidFriendly: user.preferences.kidFriendly,
                forceIndoorOnly: user.preferences.forceIndoorOnly,
              }
            : undefined,
          userLocation: { latitude: 59.9139, longitude: 10.7522 }, // Oslo
        });

        // Pick top 5 events
        const topEvents = rankedEvents.slice(0, 5).map((re) => ({
          id: re.event.id,
          title: re.event.title,
          startTime: re.event.startTime,
          venueName: re.event.venueName,
          priceAmount: re.event.priceAmount,
        }));

        if (topEvents.length === 0) {
          console.log(`[Cron] No suitable events for user ${user.email}, skipping`);
          continue;
        }

        // Generate and send email
        const html = generateWeekendPicksEmail(topEvents, user.name || 'there');
        await sendEmail({
          to: user.email,
          subject: '🎉 Your Weekend Picks from Saga',
          html,
        });

        console.log(`[Cron] Sent weekend picks to ${user.email}`);
      } catch (error) {
        console.error(`[Cron] Failed to send weekend picks to ${user.email}:`, error);
      }
    }

    console.log('[Cron] Weekend picks completed');
  } catch (error) {
    console.error('[Cron] Weekend picks failed:', error);
    throw error;
  }
}

/**
 * Daily Glance - Run every morning at 8am
 * Sends a summary of today's events based on user preferences
 */
export async function sendDailyGlance() {
  console.log('[Cron] Running Daily Glance...');

  try {
    // Get all active users
    const users = await prisma.user.findMany({
      where: { email: { not: null } },
      include: {
        preferences: true,
      },
    });

    console.log(`[Cron] Processing ${users.length} users for daily glance`);

    // Get today's events
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const events = await prisma.event.findMany({
      where: {
        startTime: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        venue: true,
        categories: true,
      },
    });

    console.log(`[Cron] Found ${events.length} events for today`);

    for (const user of users) {
      if (!user.email) continue;

      try {
        // Transform events
        const formattedEvents = events.map((event) => ({
          id: event.id,
          title: event.title,
          startTime: event.startTime,
          endTime: event.endTime,
          venueName: event.venue.name,
          venueCity: event.venue.city,
          venueLatitude: event.venue.latitude,
          venueLongitude: event.venue.longitude,
          priceAmount: event.priceAmount,
          categories: event.categories.map((c) => c.name),
          isOutdoor: event.isOutdoorOverride ?? false,
          popularity: event.popularity || 0,
          createdAt: event.createdAt,
        }));

        // Rank events
        const rankedEvents = await rankEvents({
          events: formattedEvents,
          userPreferences: user.preferences
            ? {
                interests: user.preferences.interests,
                maxBudget: user.preferences.maxBudget ?? undefined,
                radiusKm: user.preferences.radiusKm ?? undefined,
                kidFriendly: user.preferences.kidFriendly,
                forceIndoorOnly: user.preferences.forceIndoorOnly,
              }
            : undefined,
          userLocation: { latitude: 59.9139, longitude: 10.7522 },
        });

        // Pick top 3 events
        const topEvents = rankedEvents.slice(0, 3).map((re) => ({
          id: re.event.id,
          title: re.event.title,
          startTime: re.event.startTime,
          venueName: re.event.venueName,
          priceAmount: re.event.priceAmount,
        }));

        // Generate and send email (even if no events)
        const html = generateDailyGlanceEmail(topEvents, user.name || 'there');
        await sendEmail({
          to: user.email,
          subject: '☀️ Today at a Glance from Saga',
          html,
        });

        console.log(`[Cron] Sent daily glance to ${user.email}`);
      } catch (error) {
        console.error(`[Cron] Failed to send daily glance to ${user.email}:`, error);
      }
    }

    console.log('[Cron] Daily glance completed');
  } catch (error) {
    console.error('[Cron] Daily glance failed:', error);
    throw error;
  }
}
