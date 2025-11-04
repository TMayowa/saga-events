import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createCalendarHold } from '@/lib/calendar/google';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { start, end, title, notes } = body;

    if (!start || !end || !title) {
      return NextResponse.json(
        { error: 'Missing required fields: start, end, title' },
        { status: 400 }
      );
    }

    // Validate ISO date format
    try {
      new Date(start).toISOString();
      new Date(end).toISOString();
    } catch {
      return NextResponse.json(
        { error: 'Invalid date format. Use ISO 8601 format' },
        { status: 400 }
      );
    }

    // Check if user has granted write permission
    const preference = await prisma.userPreference.findUnique({
      where: { userId: session.user.id }
    });

    if (!preference?.allowCalendarWrite) {
      return NextResponse.json(
        { error: 'Calendar write permission not granted. Please enable it in preferences.' },
        { status: 403 }
      );
    }

    const result = await createCalendarHold(
      session.user.id,
      start,
      end,
      title,
      notes
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating calendar hold:', error);
    
    if (error.message === 'Calendar not connected') {
      return NextResponse.json(
        { error: 'Calendar not connected' },
        { status: 404 }
      );
    }

    if (error.message === 'Calendar write permission not granted') {
      return NextResponse.json(
        { error: 'Calendar write permission not granted' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create calendar hold' },
      { status: 500 }
    );
  }
}
