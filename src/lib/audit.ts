import { prisma } from '@/lib/db';
import { headers } from 'next/headers';

export interface AuditInput {
  actorId?: string;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, any>;
  req?: Request;
}

/**
 * Log an audit event
 * @param input - Audit log details
 */
export async function logAudit(input: AuditInput) {
  try {
    // Get IP and user agent from request if available
    let ip: string | undefined;
    let userAgent: string | undefined;

    if (input.req) {
      // Extract from Request object
      ip = input.req.headers.get('x-forwarded-for') || 
           input.req.headers.get('x-real-ip') || 
           undefined;
      userAgent = input.req.headers.get('user-agent') || undefined;
    } else {
      // Try to get from headers() for server components
      try {
        const headersList = await headers();
        ip = headersList.get('x-forwarded-for') || 
             headersList.get('x-real-ip') || 
             undefined;
        userAgent = headersList.get('user-agent') || undefined;
      } catch (e) {
        // Headers not available (likely client component)
      }
    }

    // Convert metadata to JSON string for SQLite compatibility
    const metadataString = input.metadata 
      ? JSON.stringify(input.metadata) 
      : undefined;

    await prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        actorEmail: input.actorEmail,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: metadataString,
        ip,
        userAgent,
      },
    });
  } catch (error) {
    // Log error but don't throw - audit logging should not break the app
    console.error('Failed to create audit log:', error);
  }
}

/**
 * Audit action constants for consistency
 */
export const AuditAction = {
  // User management
  USER_ROLE_CHANGED: 'user.role.changed',
  USER_SUSPENDED: 'user.suspended',
  USER_UNSUSPENDED: 'user.unsuspended',
  USER_CREATED: 'user.created',
  USER_DELETED: 'user.deleted',

  // Event moderation
  EVENT_APPROVED: 'event.approved',
  EVENT_REJECTED: 'event.rejected',
  EVENT_RESTORED: 'event.restored',
  EVENT_DELETED: 'event.deleted',
  EVENT_BULK_APPROVED: 'event.bulk.approved',

  // Organizer management
  ORGANIZER_CREATED: 'organizer.created',
  ORGANIZER_UPDATED: 'organizer.updated',
  ORGANIZER_DELETED: 'organizer.deleted',
  ORGANIZER_RESTORED: 'organizer.restored',

  // Membership management
  MEMBER_ADDED: 'member.added',
  MEMBER_ROLE_CHANGED: 'member.role.changed',
  MEMBER_REMOVED: 'member.removed',

  // Flag management
  FLAG_RESOLVED: 'flag.resolved',
  FLAG_DISMISSED: 'flag.dismissed',
} as const;

export type AuditActionType = typeof AuditAction[keyof typeof AuditAction];
