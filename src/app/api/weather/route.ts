import { NextResponse } from 'next/server';
import { getWeather } from '@/lib/weather';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (!latStr || !lngStr || !from || !to) {
      return NextResponse.json(
        { error: 'Missing required parameters: lat, lng, from, to' },
        { status: 400 }
      );
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { error: 'Invalid latitude or longitude' },
        { status: 400 }
      );
    }

    // Validate coordinates
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return NextResponse.json(
        { error: 'Coordinates out of range' },
        { status: 400 }
      );
    }

    // Validate ISO date format
    try {
      new Date(from).toISOString();
      new Date(to).toISOString();
    } catch {
      return NextResponse.json(
        { error: 'Invalid date format. Use ISO 8601 format' },
        { status: 400 }
      );
    }

    const weather = await getWeather(lat, lng, from, to);

    return NextResponse.json(weather);
  } catch (error: any) {
    console.error('Error getting weather:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get weather' },
      { status: 500 }
    );
  }
}
