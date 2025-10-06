import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { v4 as uuid } from 'uuid';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    
    // Always return success to avoid user enumeration
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists with that email, a reset link has been sent.'
      });
    }

    // Delete any existing tokens for this user
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

    // Create new reset token
    const token = uuid();
    const expires = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expires }
    });

    // Send email if EMAIL_SERVER is configured
    if (process.env.EMAIL_SERVER) {
      const url = `${process.env.NEXTAUTH_URL}/reset-password/${token}`;
      const transporter = nodemailer.createTransport(process.env.EMAIL_SERVER);

      await transporter.sendMail({
        to: email,
        from: process.env.EMAIL_FROM,
        subject: 'Reset your Saga password',
        text: `Click to reset your password: ${url}\n\nThis link expires in 30 minutes.`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Reset your password</h2>
            <p>You requested to reset your password for your Saga account.</p>
            <p>
              <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px;">
                Reset Password
              </a>
            </p>
            <p style="color: #666; font-size: 14px;">
              Or copy and paste this link: <br/>
              ${url}
            </p>
            <p style="color: #666; font-size: 14px;">
              This link expires in 30 minutes.
            </p>
            <p style="color: #666; font-size: 14px;">
              If you didn't request this, you can safely ignore this email.
            </p>
          </div>
        `
      });
    }

    return NextResponse.json({
      message: 'If an account exists with that email, a reset link has been sent.'
    });
  } catch (error) {
    console.error('Password reset request error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
