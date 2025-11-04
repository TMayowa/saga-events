import { NextResponse } from 'next/server';
import { sendDailyGlance } from '@/lib/cron/retention';

// POST /api/cron/daily-glance - Trigger daily morning glance
export async function POST(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await sendDailyGlance();
    return NextResponse.json({ success: true, message: 'Daily glance sent' });
  } catch (error) {
    console.error('[Cron API] Daily glance failed:', error);
    return NextResponse.json(
      { error: 'Failed to send daily glance' },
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
    await sendDailyGlance();
    return NextResponse.json({ success: true, message: 'Daily glance sent' });
  } catch (error) {
    console.error('[Cron API] Daily glance failed:', error);
    return NextResponse.json(
      { error: 'Failed to send daily glance' },
      { status: 500 }
    );
  }
}
