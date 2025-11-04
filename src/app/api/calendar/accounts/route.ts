import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/calendar/accounts - List user's connected calendar accounts
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accounts = await prisma.calendarAccount.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        provider: true,
        email: true,
        scopes: true,
        createdAt: true,
      },
    });

    // Parse scopes and determine permissions
    const accountsWithPermissions = accounts.map(account => {
      const scopes = JSON.parse(account.scopes || '[]');
      return {
        id: account.id,
        provider: account.provider,
        email: account.email,
        canReadCalendar: scopes.includes('https://www.googleapis.com/auth/calendar.readonly') ||
                        scopes.includes('https://www.googleapis.com/auth/calendar'),
        canWriteCalendar: scopes.includes('https://www.googleapis.com/auth/calendar.events') ||
                         scopes.includes('https://www.googleapis.com/auth/calendar'),
        createdAt: account.createdAt,
      };
    });

    return NextResponse.json({ accounts: accountsWithPermissions });
  } catch (error) {
    console.error('[Calendar Accounts Error]', error);
    return NextResponse.json(
      { error: 'Failed to fetch calendar accounts' },
      { status: 500 }
    );
  }
}
