import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkImages() {
  const events = await prisma.event.findMany({
    take: 5,
    select: {
      title: true,
      imageUrls: true
    }
  });

  console.log('Sample events from database:\n');
  events.forEach((e, i) => {
    console.log(`${i + 1}. ${e.title}`);
    console.log(`   Image: ${e.imageUrls}\n`);
  });

  await prisma.$disconnect();
}

checkImages();
