import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { exchangeCodeForTokens } from '@/lib/calendar/google';
import { google } from 'googleapis';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state'); // userId
    const error = searchParams.get('error');

    if (error) {
      console.error('[Calendar OAuth Error]', error);
      return NextResponse.redirect(
        new URL('/settings?calendar_error=' + error, req.url)
      );
    }

    if (!code || !state) {
      console.error('[Calendar OAuth] Missing code or state');
      return NextResponse.redirect(
        new URL('/settings?calendar_error=missing_params', req.url)
      );
    }

    const userId = state;

    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code);

    console.log('[Tokens Received]', { 
      hasAccessToken: !!tokens.access_token, 
      hasRefreshToken: !!tokens.refresh_token,
      scopes: tokens.scope 
    });

    if (!tokens.access_token || !tokens.refresh_token) {
      throw new Error('Invalid tokens received');
    }

    // Get user's email from Google using the same OAuth2 client that has credentials
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    oauth2Client.setCredentials(tokens);
    
    console.log('[Fetching User Info]', { accessToken: tokens.access_token?.substring(0, 20) + '...' });
    
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    const email = userInfo.data.email!;
    
    console.log('[User Info Retrieved]', { email });

    // Store tokens in database
    const savedAccount = await prisma.calendarAccount.upsert({
      where: {
        userId_provider: {
          userId,
          provider: 'google'
        }
      },
      create: {
        userId,
        provider: 'google',
        email,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        scopes: JSON.stringify(tokens.scope?.split(' ') || []),
        expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null
      },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        scopes: JSON.stringify(tokens.scope?.split(' ') || []),
        expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null
      }
    });

    console.log('[Calendar Connected]', { userId, email, provider: 'google', scopes: tokens.scope });

    // Redirect back to settings with success
    return NextResponse.redirect(
      new URL('/settings?calendar_connected=success', req.url)
    );
  } catch (error: any) {
    console.error('[Calendar Callback Error]', error);
    console.error('[Error Details]', error.message, error.stack);
    return NextResponse.redirect(
      new URL('/settings?calendar_error=auth_failed&details=' + encodeURIComponent(error.message), req.url)
    );
  }
}
