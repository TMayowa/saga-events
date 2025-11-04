import { google } from 'googleapis';
import { prisma } from '@/lib/db';

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export const CALENDAR_SCOPES = {
  READ_ONLY: 'https://www.googleapis.com/auth/calendar.readonly',
  EVENTS: 'https://www.googleapis.com/auth/calendar.events'
};

// Generate OAuth URL
export function getAuthUrl(userId: string, requestWriteAccess: boolean = false): string {
  const scopes = requestWriteAccess 
    ? [CALENDAR_SCOPES.READ_ONLY, CALENDAR_SCOPES.EVENTS, 'https://www.googleapis.com/auth/userinfo.email']
    : [CALENDAR_SCOPES.READ_ONLY, 'https://www.googleapis.com/auth/userinfo.email'];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    state: userId, // Pass userId to retrieve after callback
    prompt: 'consent' // Force consent to get refresh token
  });
}

// Exchange code for tokens
export async function exchangeCodeForTokens(code: string) {
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

// Get or refresh access token
async function getAccessToken(userId: string): Promise<string> {
  const account = await prisma.calendarAccount.findUnique({
    where: { userId_provider: { userId, provider: 'google' } }
  });

  if (!account) {
    throw new Error('Calendar not connected');
  }

  // Check if token is expired
  const now = new Date();
  const expiresAt = account.expiresAt;

  if (expiresAt && expiresAt > now) {
    return account.accessToken;
  }

  // Refresh token
  oauth2Client.setCredentials({
    refresh_token: account.refreshToken
  });

  const { credentials } = await oauth2Client.refreshAccessToken();
  
  // Update stored tokens
  await prisma.calendarAccount.update({
    where: { id: account.id },
    data: {
      accessToken: credentials.access_token!,
      expiresAt: credentials.expiry_date ? new Date(credentials.expiry_date) : null
    }
  });

  return credentials.access_token!;
}

// Get free/busy windows
export async function getFreeWindows(
  userId: string,
  from: string,
  to: string
): Promise<{ start: string; end: string }[]> {
  const accessToken = await getAccessToken(userId);
  oauth2Client.setCredentials({ access_token: accessToken });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin: from,
      timeMax: to,
      items: [{ id: 'primary' }]
    }
  });

  const busy = response.data.calendars?.primary?.busy || [];
  
  // Convert busy times to free windows
  const freeWindows: { start: string; end: string }[] = [];
  const startTime = new Date(from);
  const endTime = new Date(to);

  let currentStart = startTime;

  for (const busyPeriod of busy) {
    const busyStart = new Date(busyPeriod.start!);
    const busyEnd = new Date(busyPeriod.end!);

    // Add free window before this busy period
    if (currentStart < busyStart) {
      freeWindows.push({
        start: currentStart.toISOString(),
        end: busyStart.toISOString()
      });
    }

    currentStart = busyEnd;
  }

  // Add final free window if there's time left
  if (currentStart < endTime) {
    freeWindows.push({
      start: currentStart.toISOString(),
      end: endTime.toISOString()
    });
  }

  return freeWindows;
}

// Create calendar hold (event)
export async function createCalendarHold(
  userId: string,
  start: string,
  end: string,
  title: string,
  notes?: string
): Promise<{ id: string; status: string }> {
  const accessToken = await getAccessToken(userId);
  oauth2Client.setCredentials({ access_token: accessToken });

  // Check if user has granted write permission
  const account = await prisma.calendarAccount.findUnique({
    where: { userId_provider: { userId, provider: 'google' } }
  });

  if (!account) {
    throw new Error('Calendar not connected');
  }

  const scopes = JSON.parse(account.scopes);
  if (!scopes.includes(CALENDAR_SCOPES.EVENTS)) {
    throw new Error('Calendar write permission not granted');
  }

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  // Try to find or create "Saga Holds" calendar
  let sagaCalendarId = 'primary'; // Fallback to primary

  try {
    const calendarList = await calendar.calendarList.list();
    const sagaCalendar = calendarList.data.items?.find(
      cal => cal.summary === 'Saga Holds'
    );

    if (sagaCalendar) {
      sagaCalendarId = sagaCalendar.id!;
    } else {
      // Create "Saga Holds" calendar
      const newCalendar = await calendar.calendars.insert({
        requestBody: {
          summary: 'Saga Holds',
          description: 'Events suggested by Saga AI',
          timeZone: 'Europe/Oslo'
        }
      });
      sagaCalendarId = newCalendar.data.id!;
    }
  } catch (error) {
    console.error('Error finding/creating Saga Holds calendar:', error);
  }

  // Create event
  const event = await calendar.events.insert({
    calendarId: sagaCalendarId,
    requestBody: {
      summary: title,
      description: notes || 'Event hold created by Saga',
      start: {
        dateTime: start,
        timeZone: 'Europe/Oslo'
      },
      end: {
        dateTime: end,
        timeZone: 'Europe/Oslo'
      },
      colorId: '9' // Blue color for Saga events
    }
  });

  return {
    id: event.data.id!,
    status: 'created'
  };
}

// Check if user has calendar connected
export async function hasCalendarConnected(userId: string): Promise<boolean> {
  const account = await prisma.calendarAccount.findUnique({
    where: { userId_provider: { userId, provider: 'google' } }
  });
  return !!account;
}

// Check if user has write permission
export async function hasWritePermission(userId: string): Promise<boolean> {
  const account = await prisma.calendarAccount.findUnique({
    where: { userId_provider: { userId, provider: 'google' } }
  });

  if (!account) return false;

  const scopes = JSON.parse(account.scopes);
  return scopes.includes(CALENDAR_SCOPES.EVENTS);
}
