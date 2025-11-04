import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixEventDates() {
  console.log('📅 Checking event dates in database...\n');

  try {
    // Get all events
    const events = await prisma.event.findMany({
      select: {
        id: true,
        title: true,
        startTs: true,
        endTs: true,
        venue: {
          select: {
            city: true,
          },
        },
      },
      orderBy: {
        startTs: 'asc',
      },
    });

    console.log(`Found ${events.length} events\n`);

    const now = new Date();
    const futureEvents = events.filter(e => new Date(e.startTs) > now);
    const pastEvents = events.filter(e => new Date(e.startTs) <= now);

    console.log(`✅ Future events: ${futureEvents.length}`);
    console.log(`⚠️  Past events: ${pastEvents.length}\n`);

    if (pastEvents.length > 0) {
      console.log('Past events to update:');
      pastEvents.forEach((event, i) => {
        console.log(`${i + 1}. [${event.venue.city}] ${event.title} - ${event.startTs.toISOString().split('T')[0]}`);
      });

      console.log('\n🔄 Updating past events to be 6 months in the future...\n');

      for (const event of pastEvents) {
        const newStartTs = new Date(event.startTs);
        newStartTs.setMonth(newStartTs.getMonth() + 6);

        const newEndTs = new Date(event.endTs);
        newEndTs.setMonth(newEndTs.getMonth() + 6);

        await prisma.event.update({
          where: { id: event.id },
          data: {
            startTs: newStartTs,
            endTs: newEndTs,
          },
        });

        console.log(`✓ Updated: ${event.title} → ${newStartTs.toISOString().split('T')[0]}`);
      }

      console.log(`\n✅ Updated ${pastEvents.length} events`);
    } else {
      console.log('✅ All events are already in the future!');
    }

    // Show upcoming events by city
    console.log('\n📊 Upcoming events by city:');
    const cities = ['Oslo', 'Bergen', 'Trondheim', 'Stavanger'];
    
    for (const city of cities) {
      const cityEvents = await prisma.event.count({
        where: {
          venue: {
            city,
          },
          startTs: {
            gte: now,
          },
        },
      });
      console.log(`  ${city}: ${cityEvents} events`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixEventDates();
