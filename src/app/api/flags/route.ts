import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await auth();
    const { eventId, reason, detail } = await req.json();

    if (!eventId || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate reason is one of the allowed values
    const validReasons = ['inappropriate', 'spam', 'duplicate', 'other'];
    if (!validReasons.includes(reason)) {
      return NextResponse.json(
        { error: 'Invalid reason' },
        { status: 400 }
      );
    }

    // Get user ID if authenticated
    const userId = session?.user?.email
      ? (await prisma.user.findUnique({ where: { email: session.user.email } }))?.id
      : undefined;

    // Create flag
    const flag = await prisma.flag.create({
      data: {
        eventId,
        reason,
        detail: detail || null,
        userId,
      },
    });

    return NextResponse.json({ flag }, { status: 201 });
  } catch (error) {
    console.error('Error creating flag:', error);
    return NextResponse.json(
      { error: 'Failed to submit flag' },
      { status: 500 }
    );
  }
}
