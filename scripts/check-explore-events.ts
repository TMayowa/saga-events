import { prisma } from '../src/lib/db';

async function checkExploreEvents() {
  console.log('🔍 Checking events that would show on /explore page...\n');
  
  // Mimic the API query
  const events = await prisma.event.findMany({ 
    where: { 
      status: 'published',
      venue: { city: 'Oslo' }
    }, 
    include: { venue: true, organizer: true }, 
    orderBy: [{ startTs: 'asc' }],
    take: 10
  });

  console.log(`Found ${events.length} Oslo events (first 10):\n`);
  
  events.forEach((event, i) => {
    const startDate = event.startTs.toISOString().split('T')[0];
    const hasValidImage = event.imageUrls && 
                         !event.imageUrls.includes('placeholder') &&
                         event.imageUrls.startsWith('http');
    
    console.log(`${i + 1}. ${event.title}`);
    console.log(`   Date: ${startDate}`);
    console.log(`   Image: ${hasValidImage ? '✅' : '❌'} ${event.imageUrls.substring(0, 50)}...`);
    console.log('');
  });

  await prisma.$disconnect();
}

checkExploreEvents();
