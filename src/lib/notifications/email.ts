import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('[Email] SMTP credentials not configured, skipping email send');
    return { success: false, error: 'SMTP not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Saga Events" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log('[Email] Sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[Email] Failed to send:', error);
    return { success: false, error };
  }
}

interface Event {
  id: string;
  title: string;
  startTime: Date;
  venueName: string;
  priceAmount?: number | null;
}

export function generateWeekendPicksEmail(events: Event[], userName: string) {
  const eventList = events
    .map(
      (event) => `
      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h3 style="margin: 0 0 8px 0; color: #111827;">${event.title}</h3>
        <p style="margin: 4px 0; color: #6b7280;">
          📅 ${new Date(event.startTime).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        <p style="margin: 4px 0; color: #6b7280;">📍 ${event.venueName}</p>
        ${event.priceAmount ? `<p style="margin: 4px 0; color: #6b7280;">💰 ${event.priceAmount} NOK</p>` : ''}
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/events/${event.id}" 
           style="display: inline-block; margin-top: 8px; padding: 8px 16px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px;">
          View Event
        </a>
      </div>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Your Weekend Picks</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #3b82f6; margin-bottom: 8px;">🎉 Your Weekend Picks</h1>
        <p style="color: #6b7280; margin-bottom: 24px;">Hi ${userName}, here are some events we think you'll love this weekend!</p>
        
        ${eventList}
        
        <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
          <p style="color: #6b7280; font-size: 14px;">
            Want to discover more? 
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/ai" style="color: #3b82f6; text-decoration: none;">Chat with Saga</a>
          </p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 16px;">
            You're receiving this because you opted in to weekend picks. 
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/settings" style="color: #9ca3af;">Manage preferences</a>
          </p>
        </div>
      </body>
    </html>
  `;
}

export function generateDailyGlanceEmail(events: Event[], userName: string) {
  const eventList = events
    .map(
      (event) => `
      <li style="margin-bottom: 8px;">
        <strong>${event.title}</strong> at ${new Date(event.startTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })} 
        · ${event.venueName}
      </li>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Today at a Glance</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #3b82f6; margin-bottom: 8px;">☀️ Today at a Glance</h1>
        <p style="color: #6b7280; margin-bottom: 16px;">Good morning ${userName}! Here's what's happening today:</p>
        
        ${
          events.length > 0
            ? `
          <ul style="list-style: none; padding: 0; margin-bottom: 24px;">
            ${eventList}
          </ul>
        `
            : `
          <p style="color: #6b7280; margin-bottom: 24px;">No events scheduled for today. Check out what's happening in Oslo!</p>
        `
        }
        
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/ai" 
           style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px;">
          Discover Events
        </a>
        
        <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
          <p style="color: #9ca3af; font-size: 12px;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/settings" style="color: #9ca3af;">Manage preferences</a>
          </p>
        </div>
      </body>
    </html>
  `;
}
