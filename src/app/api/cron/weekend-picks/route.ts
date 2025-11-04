import { NextResponse } from 'next/server';
import { sendWeekendPicks } from '@/lib/cron/retention';

// POST /api/cron/weekend-picks - Trigger Friday weekend picks
export async function POST(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await sendWeekendPicks();
    return NextResponse.json({ success: true, message: 'Weekend picks sent' });
  } catch (error) {
    console.error('[Cron API] Weekend picks failed:', error);
    return NextResponse.json(
      { error: 'Failed to send weekend picks' },
      { status: 500 }
    );
  }
}

// Allow GET for testing in development
export async function GET(request: Request) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  try {
    await sendWeekendPicks();
    return NextResponse.json({ success: true, message: 'Weekend picks sent' });
  } catch (error) {
    console.error('[Cron API] Weekend picks failed:', error);
    return NextResponse.json(
      { error: 'Failed to send weekend picks' },
      { status: 500 }
    );
  }
}
