import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkImportedEvents() {
  // Check for one of the imported events
  const event = await prisma.event.findFirst({
    where: {
      title: {
        contains: 'Oslo Jazz Night'
      }
    },
    select: {
      title: true,
      imageUrls: true,
      category: true,
      venue: {
        select: {
          name: true,
          city: true
        }
      }
    }
  });

  if (event) {
    console.log('✅ Found imported event:\n');
    console.log(`Title: ${event.title}`);
    console.log(`Category: ${event.category}`);
    console.log(`Venue: ${event.venue.name}, ${event.venue.city}`);
    console.log(`Image: ${event.imageUrls}\n`);
  } else {
    console.log('❌ No imported events found in database');
    console.log('💡 The events may need to be imported again\n');
    
    // Show total event count
    const totalEvents = await prisma.event.count();
    console.log(`Total events in database: ${totalEvents}`);
  }

  await prisma.$disconnect();
}

checkImportedEvents();
