import { prisma } from '../src/lib/db';

async function checkAllEvents() {
  const totalEvents = await prisma.event.count();
  console.log(`📊 Total events in database: ${totalEvents}\n`);

  // Get events by city
  const cities = await prisma.event.findMany({
    select: { venue: { select: { city: true } } },
    distinct: ['venueId']
  });

  const cityGroups = await prisma.event.groupBy({
    by: ['venueId'],
    _count: true
  });

  console.log('Events by city:');
  const eventsByCity = await prisma.event.findMany({
    include: { venue: true }
  });

  const cityMap = new Map<string, number>();
  eventsByCity.forEach(e => {
    const city = e.venue.city;
    cityMap.set(city, (cityMap.get(city) || 0) + 1);
  });

  cityMap.forEach((count, city) => {
    console.log(`  ${city}: ${count} events`);
  });

  console.log('\n🔍 Sample events from each source:\n');

  // Check for imported events
  const importedEvent = await prisma.event.findFirst({
    where: {
      title: { contains: 'Jazz' }
    },
    include: { venue: true }
  });

  if (importedEvent) {
    console.log('✅ Found imported event:');
    console.log(`   Title: ${importedEvent.title}`);
    console.log(`   City: ${importedEvent.venue.city}`);
    console.log(`   Image: ${importedEvent.imageUrls}`);
  }

  console.log('\n📝 First 5 events (by creation date):');
  const recentEvents = await prisma.event.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: {
      title: true,
      imageUrls: true,
      venue: { select: { city: true } },
      createdAt: true
    }
  });

  recentEvents.forEach((e, i) => {
    console.log(`${i + 1}. ${e.title} (${e.venue.city})`);
    console.log(`   Created: ${e.createdAt.toISOString().split('T')[0]}`);
    console.log(`   Image: ${e.imageUrls.substring(0, 60)}...`);
  });

  await prisma.$disconnect();
}

checkAllEvents();
