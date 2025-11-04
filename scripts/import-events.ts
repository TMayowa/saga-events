import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Valid categories
const VALID_CATEGORIES = [
  'Music & Concerts',
  'Tech & Startups',
  'Sports & Fitness',
  'Arts & Culture',
  'Food & Drink',
  'Language Exchange',
  'Outdoors',
  'Family',
  'Nightlife',
  'Education'
];

interface ScrapedEvent {
  title: string;
  category: string;
  description: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  venueName: string;
  venueAddress: string;
  city: string;
  latitude: number;
  longitude: number;
  priceNOK: number;
  isFree: boolean;
  imageUrl?: string;
  ticketsUrl?: string;
  language: string;
  audience: string;
  tags: string;
  organizerName: string;
  organizerBio?: string;
  organizerWebsite?: string;
  organizerEmail?: string;
}

interface ScrapedData {
  events: ScrapedEvent[];
}

function validateEvent(event: ScrapedEvent, index: number): string[] {
  const errors: string[] = [];
  const prefix = `Event ${index + 1} "${event.title}":`;

  // Required fields
  if (!event.title || event.title.length < 3) {
    errors.push(`${prefix} Title must be at least 3 characters`);
  }
  if (!event.category || !VALID_CATEGORIES.includes(event.category)) {
    errors.push(`${prefix} Invalid category "${event.category}". Must be one of: ${VALID_CATEGORIES.join(', ')}`);
  }
  if (!event.description || event.description.length < 50) {
    errors.push(`${prefix} Description must be at least 50 characters`);
  }
  if (!event.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(event.startDate)) {
    errors.push(`${prefix} Invalid startDate format. Use YYYY-MM-DD`);
  }
  if (!event.startTime || !/^\d{2}:\d{2}$/.test(event.startTime)) {
    errors.push(`${prefix} Invalid startTime format. Use HH:MM`);
  }
  if (!event.endDate || !/^\d{4}-\d{2}-\d{2}$/.test(event.endDate)) {
    errors.push(`${prefix} Invalid endDate format. Use YYYY-MM-DD`);
  }
  if (!event.endTime || !/^\d{2}:\d{2}$/.test(event.endTime)) {
    errors.push(`${prefix} Invalid endTime format. Use HH:MM`);
  }

  // Date validation
  const startDateTime = new Date(`${event.startDate}T${event.startTime}`);
  const endDateTime = new Date(`${event.endDate}T${event.endTime}`);
  const now = new Date();

  if (startDateTime < now) {
    errors.push(`${prefix} Start date must be in the future`);
  }
  if (endDateTime <= startDateTime) {
    errors.push(`${prefix} End date/time must be after start date/time`);
  }

  // Venue
  if (!event.venueName || event.venueName.length < 2) {
    errors.push(`${prefix} Venue name is required`);
  }
  if (!event.venueAddress || event.venueAddress.length < 10) {
    errors.push(`${prefix} Venue address must be at least 10 characters`);
  }
  if (!event.city || event.city.length < 2) {
    errors.push(`${prefix} City is required`);
  }

  // Coordinates
  if (typeof event.latitude !== 'number' || event.latitude < -90 || event.latitude > 90) {
    errors.push(`${prefix} Invalid latitude. Must be number between -90 and 90`);
  }
  if (typeof event.longitude !== 'number' || event.longitude < -180 || event.longitude > 180) {
    errors.push(`${prefix} Invalid longitude. Must be number between -180 and 180`);
  }

  // Price
  if (typeof event.priceNOK !== 'number' || event.priceNOK < 0) {
    errors.push(`${prefix} Price must be a positive number`);
  }
  if (typeof event.isFree !== 'boolean') {
    errors.push(`${prefix} isFree must be true or false`);
  }
  if (event.isFree && event.priceNOK > 0) {
    errors.push(`${prefix} Free events must have priceNOK = 0`);
  }
  if (!event.isFree && event.priceNOK === 0) {
    errors.push(`${prefix} Paid events must have priceNOK > 0`);
  }

  // Other fields
  if (!event.language) {
    errors.push(`${prefix} Language is required`);
  }
  if (!event.audience) {
    errors.push(`${prefix} Audience is required`);
  }
  if (!event.tags) {
    errors.push(`${prefix} Tags are required`);
  }
  if (!event.organizerName || event.organizerName.length < 2) {
    errors.push(`${prefix} Organizer name is required`);
  }

  return errors;
}

async function importEvents() {
  console.log('🚀 Starting event import process...\n');

  // Read JSON file
  const filePath = path.join(process.cwd(), 'scraped-events.json');
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ Error: scraped-events.json not found in project root');
    console.log('\n💡 Create a file named "scraped-events.json" with your scraped events.');
    console.log('📖 See EVENT_SCRAPING_GUIDE.md for the correct format.\n');
    process.exit(1);
  }

  let data: ScrapedData;
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    data = JSON.parse(fileContent);
  } catch (error) {
    console.error('❌ Error parsing JSON file:', error);
    console.log('\n💡 Make sure your JSON is valid. Use https://jsonlint.com to validate.\n');
    process.exit(1);
  }

  if (!data.events || !Array.isArray(data.events)) {
    console.error('❌ Error: JSON must have an "events" array');
    process.exit(1);
  }

  console.log(`📊 Found ${data.events.length} events to import\n`);

  // Validate all events first
  console.log('🔍 Validating events...\n');
  let hasErrors = false;
  const allErrors: string[] = [];

  data.events.forEach((event, index) => {
    const errors = validateEvent(event, index);
    if (errors.length > 0) {
      hasErrors = true;
      allErrors.push(...errors);
      errors.forEach(err => console.error(`  ❌ ${err}`));
    }
  });

  if (hasErrors) {
    console.error(`\n❌ Validation failed with ${allErrors.length} errors`);
    console.log('\n💡 Fix the errors above and try again.\n');
    process.exit(1);
  }

  console.log('✅ All events validated successfully!\n');

  // Import events
  console.log('📥 Importing events...\n');
  
  let importedCount = 0;
  let skippedCount = 0;
  const errors: string[] = [];

  for (const [index, eventData] of data.events.entries()) {
    try {
      console.log(`Processing ${index + 1}/${data.events.length}: ${eventData.title}`);

      // Find or create organizer
      const organizerSlug = eventData.organizerName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Need to get a user to be the owner - we'll use the first admin user
      const adminUser = await prisma.user.findFirst({
        where: { role: 'admin' }
      });

      if (!adminUser) {
        throw new Error('No admin user found. Please create an admin user first.');
      }

      let organizer = await prisma.organizer.findUnique({
        where: { slug: organizerSlug }
      });

      if (!organizer) {
        organizer = await prisma.organizer.create({
          data: {
            name: eventData.organizerName,
            slug: organizerSlug,
            bio: eventData.organizerBio || `${eventData.organizerName} organizes events`,
            website: eventData.organizerWebsite || null,
            contactEmail: eventData.organizerEmail || null,
            verified: false,
            ownerId: adminUser.id
          }
        });
        console.log(`  ✅ Created organizer: ${eventData.organizerName}`);
      }

      // Find or create venue
      let venue = await prisma.venue.findFirst({
        where: {
          name: eventData.venueName,
          city: eventData.city
        }
      });

      if (!venue) {
        venue = await prisma.venue.create({
          data: {
            name: eventData.venueName,
            address: eventData.venueAddress,
            city: eventData.city,
            lat: eventData.latitude,
            lng: eventData.longitude,
            images: eventData.imageUrl || ''
          }
        });
        console.log(`  ✅ Created venue: ${eventData.venueName}`);
      }

      // Create event
      const startTs = new Date(`${eventData.startDate}T${eventData.startTime}:00`);
      const endTs = new Date(`${eventData.endDate}T${eventData.endTime}:00`);

      const event = await prisma.event.create({
        data: {
          title: eventData.title,
          category: eventData.category,
          tags: eventData.tags,
          description: eventData.description,
          startTs,
          endTs,
          priceNok: eventData.priceNOK,
          isFree: eventData.isFree,
          imageUrls: eventData.imageUrl || 'https://via.placeholder.com/800x600?text=Event+Image',
          language: eventData.language,
          audience: eventData.audience,
          ticketsUrl: eventData.ticketsUrl || null,
          status: 'published',
          organizerId: organizer.id,
          venueId: venue.id,
          popularityScore: 0
        }
      });

      console.log(`  ✅ Imported: ${event.title}\n`);
      importedCount++;

    } catch (error: any) {
      console.error(`  ❌ Error importing event: ${error.message}\n`);
      errors.push(`Event ${index + 1} "${eventData.title}": ${error.message}`);
      skippedCount++;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 IMPORT SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successfully imported: ${importedCount} events`);
  console.log(`❌ Skipped (errors): ${skippedCount} events`);
  console.log(`📝 Total processed: ${data.events.length} events`);
  console.log('='.repeat(60) + '\n');

  if (errors.length > 0) {
    console.log('❌ Errors encountered:\n');
    errors.forEach(err => console.log(`  - ${err}`));
    console.log('');
  }

  if (importedCount > 0) {
    console.log('🎉 Import completed! Events are now live in your app.');
    console.log('👀 View them at: http://localhost:3000/explore\n');
  }

  await prisma.$disconnect();
}

// Run import
importEvents()
  .catch((error) => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });
