import { prisma } from '../src/lib/db';

async function checkInvalidImages() {
  console.log('🔍 Checking for events with invalid imageUrls...\n');
  
  const allEvents = await prisma.event.findMany({
    where: { status: 'published' },
    select: {
      id: true,
      title: true,
      imageUrls: true,
      venue: { select: { city: true } }
    }
  });

  console.log(`Total published events: ${allEvents.length}\n`);

  const issues: any[] = [];

  allEvents.forEach(event => {
    const url = event.imageUrls;
    
    // Check for common issues
    if (!url || url === '') {
      issues.push({ event: event.title, issue: 'Empty/null URL', url });
    } else if (url.includes('placeholder')) {
      issues.push({ event: event.title, issue: 'Placeholder URL', url });
    } else if (!url.startsWith('http')) {
      issues.push({ event: event.title, issue: 'Not a valid URL', url });
    }
  });

  if (issues.length > 0) {
    console.log(`❌ Found ${issues.length} events with image issues:\n`);
    issues.forEach((issue, i) => {
      console.log(`${i + 1}. ${issue.event}`);
      console.log(`   Issue: ${issue.issue}`);
      console.log(`   URL: ${issue.url || '(empty)'}`);
      console.log('');
    });
  } else {
    console.log('✅ All events have valid image URLs!');
  }

  // Show sample of working URLs
  const working = allEvents.filter(e => 
    e.imageUrls && 
    e.imageUrls.startsWith('http') && 
    !e.imageUrls.includes('placeholder')
  ).slice(0, 5);

  console.log('\n✅ Sample of events with valid URLs:');
  working.forEach((e, i) => {
    console.log(`${i + 1}. ${e.title}`);
    console.log(`   ${e.imageUrls.substring(0, 70)}...`);
  });

  await prisma.$disconnect();
}

checkInvalidImages();
