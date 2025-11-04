import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getFreeWindows } from '@/lib/calendar/google';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (!from || !to) {
      return NextResponse.json(
        { error: 'Missing required parameters: from, to' },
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

    const freeWindows = await getFreeWindows(session.user.id, from, to);

    return NextResponse.json({ free: freeWindows });
  } catch (error: any) {
    console.error('Error getting free windows:', error);
    
    if (error.message === 'Calendar not connected') {
      return NextResponse.json(
        { error: 'Calendar not connected' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to get free windows' },
      { status: 500 }
    );
  }
}
