import { prisma } from '../src/lib/db';

// Category-specific Unsplash images
const categoryImages: Record<string, string[]> = {
  'Music & Concerts': [
    'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
  ],
  'Tech & Startups': [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
  ],
  'Sports & Fitness': [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
    'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800',
    'https://images.unsplash.com/photo-1522163182402-834f871fd851?w=800',
  ],
  'Arts & Culture': [
    'https://images.unsplash.com/photo-1569704283526-ba84d68f2b1f?w=800',
    'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=800',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
  ],
  'Food & Drink': [
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800',
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
  ],
  'Language Exchange': [
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
    'https://images.unsplash.com/photo-1557426272-fc759fdf7a8d?w=800',
  ],
  'Outdoors': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=800',
    'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800',
  ],
  'Family': [
    'https://images.unsplash.com/photo-1543427905-281ec3c96e2e?w=800',
    'https://images.unsplash.com/photo-1607267172665-ee0e6dbb7dda?w=800',
  ],
  'Nightlife': [
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
  ],
  'Education': [
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800',
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800',
  ]
};

function getRandomImage(category: string): string {
  const images = categoryImages[category];
  if (!images || images.length === 0) {
    // Fallback generic event image
    return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800';
  }
  return images[Math.floor(Math.random() * images.length)];
}

async function fixAllImages() {
  console.log('🔧 Fixing all events with invalid images...\n');

  const problematicEvents = await prisma.event.findMany({
    where: {
      status: 'published',
      OR: [
        { imageUrls: { startsWith: '/uploads' } },
        { imageUrls: { contains: 'placeholder' } }
      ]
    },
    select: {
      id: true,
      title: true,
      category: true,
      imageUrls: true
    }
  });

  console.log(`Found ${problematicEvents.length} events to fix\n`);

  let fixed = 0;
  for (const event of problematicEvents) {
    const newImage = getRandomImage(event.category);
    
    await prisma.event.update({
      where: { id: event.id },
      data: { imageUrls: newImage }
    });

    console.log(`✅ ${event.title}`);
    console.log(`   ${event.category} → ${newImage.substring(0, 60)}...`);
    fixed++;
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Fixed ${fixed} events!`);
  console.log('🎉 All events now have valid Unsplash images');
  console.log('='.repeat(60) + '\n');

  await prisma.$disconnect();
}

fixAllImages();
