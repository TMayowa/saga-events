import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAuthUrl } from '@/lib/calendar/google';

// GET /api/calendar/auth - Redirect to Google OAuth
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.redirect(new URL('/sign-in?next=/settings', req.url));
    }

    // Request both read and write access
    const authUrl = getAuthUrl(session.user.id, true);
    
    return NextResponse.redirect(authUrl);
  } catch (error: any) {
    console.error('Error generating calendar auth URL:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate auth URL' },
      { status: 500 }
    );
  }
}
