import { prisma } from '../src/lib/db';

async function testApiData() {
  console.log('🔍 Testing what API returns for events...\n');
  
  const events = await prisma.event.findMany({
    where: { 
      status: 'published',
      venue: { city: 'Oslo' }
    },
    take: 3,
    include: { 
      venue: true, 
      organizer: true 
    },
    orderBy: [{ startTs: 'asc' }]
  });

  console.log(`Found ${events.length} Oslo events\n`);
  
  events.forEach((event, i) => {
    console.log(`${i + 1}. ${event.title}`);
    console.log(`   Category: ${event.category}`);
    console.log(`   imageUrls field: "${event.imageUrls}"`);
    console.log(`   Type: ${typeof event.imageUrls}`);
    console.log(`   Length: ${event.imageUrls?.length || 0}`);
    console.log(`   First 100 chars: ${event.imageUrls?.substring(0, 100)}`);
    console.log('');
  });

  // Test JSON serialization (like API does)
  console.log('📦 Testing JSON serialization (what browser receives):\n');
  const serialized = JSON.parse(JSON.stringify({ events }));
  console.log('First event imageUrls after JSON serialization:');
  console.log(serialized.events[0]?.imageUrls);
  console.log('');

  await prisma.$disconnect();
}

testApiData();
