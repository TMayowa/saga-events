import { prisma } from '@/lib/db';

export default async function sitemap() {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  
  const events = await prisma.event.findMany({
    where: { status: 'published' },
    select: { id: true, updatedAt: true },
  });

  return [
    {
      url: base + '/',
      changeFrequency: 'daily' as const,
      priority: 0.7,
    },
    {
      url: base + '/explore',
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    ...events.map((e) => ({
      url: `${base}/event/${e.id}`,
      lastModified: e.updatedAt,
    })),
  ];
}