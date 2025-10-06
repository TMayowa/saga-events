import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET /api/venues?q=Spektrum&city=Oslo&bounds=swLng,swLat,neLng,neLat
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const city = searchParams.get('city') || undefined;
  const bounds = searchParams.get('bounds');

  const where: any = {};
  if (city) where.city = city;
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { address: { contains: q, mode: 'insensitive' } }
    ];
  }
  if (bounds) {
    const [swLng, swLat, neLng, neLat] = bounds.split(',').map(Number);
    if ([swLng, swLat, neLng, neLat].every((n) => Number.isFinite(n))) {
      where.AND = [
        { lat: { gte: Math.min(swLat, neLat), lte: Math.max(swLat, neLat) } },
        { lng: { gte: Math.min(swLng, neLng), lte: Math.max(swLng, neLng) } }
      ];
    }
  }

  const venues = await prisma.venue.findMany({ where, take: 20 });
  return NextResponse.json({ venues });
}
