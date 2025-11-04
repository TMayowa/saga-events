import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface ScrapedEvent {
  title: string;
  imageUrl?: string;
  venueName?: string;
  city?: string;
}

interface ScrapedData {
  events: ScrapedEvent[];
}

async function updateEventImages() {
  console.log('📸 Updating event images from scraped-events.json...\n');

  // Read JSON file
  const filePath = path.join(process.cwd(), 'scraped-events.json');
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ Error: scraped-events.json not found');
    console.log('\n💡 Make sure scraped-events.json exists in project root\n');
    process.exit(1);
  }

  let data: ScrapedData;
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    data = JSON.parse(fileContent);
  } catch (error) {
    console.error('❌ Error parsing JSON:', error);
    process.exit(1);
  }

  if (!data.events || !Array.isArray(data.events)) {
    console.error('❌ Error: JSON must have an "events" array');
    process.exit(1);
  }

  console.log(`Found ${data.events.length} events in JSON file\n`);

  let updatedCount = 0;
  let skippedCount = 0;
  let notFoundCount = 0;

  for (const [index, scrapedEvent] of data.events.entries()) {
    try {
      // Skip if no imageUrl in scraped data
      if (!scrapedEvent.imageUrl || scrapedEvent.imageUrl === '') {
        console.log(`${index + 1}. Skipping "${scrapedEvent.title}" - no imageUrl in JSON`);
        skippedCount++;
        continue;
      }

      // Find event by title (and optionally venue/city for better matching)
      const event = await prisma.event.findFirst({
        where: {
          title: scrapedEvent.title,
          deletedAt: null
        },
        include: {
          venue: true
        }
      });

      if (!event) {
        console.log(`${index + 1}. ⚠️  Event not found in DB: "${scrapedEvent.title}"`);
        notFoundCount++;
        continue;
      }

      // Check if already has valid image
      if (event.imageUrls && 
          event.imageUrls !== '' && 
          !event.imageUrls.includes('placeholder')) {
        console.log(`${index + 1}. ⏭️  Already has image: "${scrapedEvent.title}"`);
        skippedCount++;
        continue;
      }

      // Update with new image
      await prisma.event.update({
        where: { id: event.id },
        data: { imageUrls: scrapedEvent.imageUrl }
      });

      console.log(`${index + 1}. ✅ Updated: "${scrapedEvent.title}"`);
      console.log(`   → ${scrapedEvent.imageUrl.substring(0, 60)}...`);
      updatedCount++;

    } catch (error: any) {
      console.error(`${index + 1}. ❌ Error: ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 UPDATE SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Updated: ${updatedCount} events`);
  console.log(`⏭️  Skipped (already has image): ${skippedCount} events`);
  console.log(`⚠️  Not found in database: ${notFoundCount} events`);
  console.log(`📝 Total processed: ${data.events.length} events`);
  console.log('='.repeat(60) + '\n');

  if (updatedCount > 0) {
    console.log('🎉 Images updated! Check your app to see the changes.\n');
  }

  await prisma.$disconnect();
}

updateEventImages()
  .catch((error) => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });
