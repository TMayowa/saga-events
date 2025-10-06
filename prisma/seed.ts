import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const cities = {
  Oslo: { lat: 59.9139, lng: 10.7522 },
  Bergen: { lat: 60.39299, lng: 5.32415 },
  Stavanger: { lat: 58.969975, lng: 5.733107 },
  Trondheim: { lat: 63.4305, lng: 10.3951 }
};

function img(seed: string) { return `https://picsum.photos/seed/${seed}/1200/700`; }

async function seedCity(city: keyof typeof cities) {
  const base = cities[city];
  const user = await prisma.user.upsert({ where: { email: 'demo@saga.app' }, update: {}, create: { email: 'demo@saga.app', name: 'Demo User' } });
  const org = await prisma.organizer.upsert({ where: { slug: `city-org-${city.toLowerCase()}` }, update: {}, create: { name: `${city} Live`, slug: `city-org-${city.toLowerCase()}`, verified: true, ownerId: user.id, contactEmail: `hello@${city.toLowerCase()}.live` } });

  for (let i = 0; i < 8; i++) {
    const v = await prisma.venue.create({ data: { name: `${city} Venue ${i+1}`, address: `${city} center ${100+i}`, city, lat: base.lat + (Math.random()-0.5)*0.04, lng: base.lng + (Math.random()-0.5)*0.06, images: '' } });
    await prisma.event.create({ data: {
      title: `${city} Event ${i+1}`,
      category: ['Tech & Startups','Music & Concerts','Arts & Culture','Sports & Fitness'][i%4],
      tags: ['Live','Local','Fun'].slice(0, 2 + (i%2)).join(','),
      description: `A great ${city} event number ${i+1}.` ,
      startTs: new Date(Date.now() + (i+1)*86400000),
      endTs: new Date(Date.now() + (i+1)*86400000 + 2*3600000),
      priceNok: i%3===0 ? 0 : 150 + i*25,
      isFree: i%3===0,
      imageUrls: img(`${city}-${i}`),
      language: 'English',
      audience: i%2===0 ? 'All ages' : '18+',
      ticketsUrl: 'https://example.com/tickets',
      popularityScore: Math.floor(Math.random()*100),
      status: 'published', // Seed events are auto-approved
      organizerId: org.id,
      venueId: v.id
    }});
  }
}

async function main() {
  // Clear existing data
  await prisma.event.deleteMany({});
  await prisma.venue.deleteMany({});
  await prisma.organizer.deleteMany({});
  
  for (const c of Object.keys(cities) as (keyof typeof cities)[]) {
    await seedCity(c);
  }
  console.log('✅ Database seeded with 32 events across 4 cities');
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
