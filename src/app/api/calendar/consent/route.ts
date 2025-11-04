import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const consentSchema = z.object({
  accountId: z.string(),
  canReadCalendar: z.boolean().optional(),
  canWriteCalendar: z.boolean().optional(),
});

// POST /api/calendar/consent - Update calendar consent settings
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { accountId, canReadCalendar, canWriteCalendar } = consentSchema.parse(body);

    // Verify the account belongs to this user
    const account = await prisma.calendarAccount.findFirst({
      where: {
        id: accountId,
        userId: session.user.id,
      },
    });

    if (!account) {
      return NextResponse.json(
        { error: 'Calendar account not found' },
        { status: 404 }
      );
    }

    // Update consent settings
    const updated = await prisma.calendarAccount.update({
      where: { id: accountId },
      data: {
        canReadCalendar: canReadCalendar ?? account.canReadCalendar,
        canWriteCalendar: canWriteCalendar ?? account.canWriteCalendar,
      },
    });

    return NextResponse.json({ account: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid consent data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('[Calendar Consent Error]', error);
    return NextResponse.json(
      { error: 'Failed to update consent' },
      { status: 500 }
    );
  }
}
