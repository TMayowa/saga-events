import * as fs from 'fs';
import * as path from 'path';

interface Event {
  title: string;
  category: string;
  imageUrl?: string;
  [key: string]: any;
}

interface EventData {
  events: Event[];
}

// Curated Unsplash images for each category
const categoryImages: Record<string, string[]> = {
  'Music & Concerts': [
    'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800'
  ],
  'Tech & Startups': [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800'
  ],
  'Sports & Fitness': [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
    'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800',
    'https://images.unsplash.com/photo-1522163182402-834f871fd851?w=800',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
    'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800'
  ],
  'Arts & Culture': [
    'https://images.unsplash.com/photo-1569704283526-ba84d68f2b1f?w=800',
    'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=800',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    'https://images.unsplash.com/photo-1514339681913-a0a5d3d2b1bd?w=800',
    'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800',
    'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=800'
  ],
  'Food & Drink': [
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800',
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
    'https://images.unsplash.com/photo-1576945149838-506cd8d65acd?w=800',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800'
  ],
  'Language Exchange': [
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
    'https://images.unsplash.com/photo-1557426272-fc759fdf7a8d?w=800',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    'https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=800',
    'https://images.unsplash.com/photo-1491841573634-28140fc7ced7?w=800'
  ],
  'Outdoors': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=800',
    'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
  ],
  'Family': [
    'https://images.unsplash.com/photo-1543427905-281ec3c96e2e?w=800',
    'https://images.unsplash.com/photo-1607267172665-ee0e6dbb7dda?w=800',
    'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=800',
    'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=800',
    'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800'
  ],
  'Nightlife': [
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
    'https://images.unsplash.com/photo-1571266028243-d220c6e0e90e?w=800',
    'https://images.unsplash.com/photo-1574268602394-8f8d8b6d0b0f?w=800',
    'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=800',
    'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800'
  ],
  'Education': [
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800',
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800',
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
    'https://images.unsplash.com/photo-1513258496099-48168024aec0?w=800'
  ]
};

function getRandomImage(category: string): string {
  const images = categoryImages[category];
  if (!images || images.length === 0) {
    // Fallback to a generic event image
    return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800';
  }
  
  const randomIndex = Math.floor(Math.random() * images.length);
  return images[randomIndex];
}

async function addImagesToEvents() {
  console.log('📸 Adding images to events...\n');

  const filePath = path.join(process.cwd(), 'scraped-events.json');
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ Error: scraped-events.json not found');
    console.log('\n💡 Make sure you have scraped-events.json with events from ChatGPT\n');
    process.exit(1);
  }

  let data: EventData;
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

  console.log(`Found ${data.events.length} events\n`);

  let updatedCount = 0;
  const categoryCount: Record<string, number> = {};

  data.events.forEach((event, index) => {
    // Only add image if imageUrl is empty or missing
    if (!event.imageUrl || event.imageUrl === '') {
      event.imageUrl = getRandomImage(event.category);
      updatedCount++;
      
      // Track category counts
      categoryCount[event.category] = (categoryCount[event.category] || 0) + 1;
      
      if (index < 5) {
        console.log(`${index + 1}. ${event.title}`);
        console.log(`   Category: ${event.category}`);
        console.log(`   Image: ${event.imageUrl}\n`);
      }
    }
  });

  // Write updated data back to file
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');

  console.log('='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Updated ${updatedCount} events with images`);
  console.log(`📝 Total events: ${data.events.length}\n`);
  
  console.log('Images added per category:');
  Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .forEach(([category, count]) => {
      console.log(`  ${category}: ${count} events`);
    });
  
  console.log('\n' + '='.repeat(60));
  console.log('💾 File saved: scraped-events.json');
  console.log('🚀 Ready to import: npm run import:events\n');
}

addImagesToEvents().catch(error => {
  console.error('💥 Error:', error);
  process.exit(1);
});
