import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { UserRole, OrgRole } from '@prisma/client';

type Session = Awaited<ReturnType<typeof auth>>;

/**
 * Require authentication - basic check
 * @param requireVerifiedEmail - Whether to require verified email (default: false)
 */
export async function requireAuth(requireVerifiedEmail = false) {
  const session = await auth();
  if (!session?.user?.email) {
    throw new Error('Unauthorized');
  }

  // Fetch full user to check suspension and email verification
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      suspendedAt: true,
      emailVerified: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  if (user.suspendedAt) {
    throw new Error('Account suspended');
  }

  if (requireVerifiedEmail && !user.emailVerified) {
    throw new Error('Email not verified');
  }

  return { session, user };
}

/**
 * Require specific platform role
 * @param role - Minimum required role (attendee/organizer/admin)
 */
export async function requireRole(role: UserRole) {
  const { user } = await requireAuth();

  const roleHierarchy: Record<UserRole, number> = {
    attendee: 0,
    organizer: 1,
    admin: 2,
  };

  if (roleHierarchy[user.role] < roleHierarchy[role]) {
    throw new Error('Insufficient permissions');
  }

  return { user };
}

/**
 * Require specific organization role
 * @param organizerId - Organization ID or slug
 * @param allowedRoles - Array of allowed organization roles
 */
export async function requireOrgRole(
  organizerId: string,
  allowedRoles: OrgRole[]
) {
  const { user } = await requireAuth();

  // Admins bypass org-level checks
  if (user.role === 'admin') {
    return { user, membership: null };
  }

  // Check if organizerId is a slug or ID
  const organizer = await prisma.organizer.findFirst({
    where: {
      OR: [
        { id: organizerId },
        { slug: organizerId },
      ],
    },
    select: { id: true },
  });

  if (!organizer) {
    throw new Error('Organizer not found');
  }

  // Check membership
  const membership = await prisma.membership.findUnique({
    where: {
      userId_organizerId: {
        userId: user.id,
        organizerId: organizer.id,
      },
    },
  });

  if (!membership || !allowedRoles.includes(membership.role)) {
    throw new Error('Insufficient organization permissions');
  }

  return { user, membership };
}

/**
 * Check if user owns an organizer (creator)
 * @param organizerId - Organization ID or slug
 */
export async function requireOrgOwnership(organizerId: string) {
  const { user } = await requireAuth();

  // Admins bypass ownership checks
  if (user.role === 'admin') {
    return { user, isOwner: true };
  }

  const organizer = await prisma.organizer.findFirst({
    where: {
      OR: [
        { id: organizerId },
        { slug: organizerId },
      ],
      ownerId: user.id,
    },
  });

  if (!organizer) {
    throw new Error('Not the organizer owner');
  }

  return { user, isOwner: true };
}

/**
 * Legacy compatibility function
 * @deprecated Use requireRole() instead
 */
export async function requireRoleLegacy(role: 'organizer' | 'admin') {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, status: 401, error: 'Unauthorized' } as const;
  }

  const userRole = (session.user as any).role || 'attendee';
  const allowed = role === 'organizer' ? ['organizer', 'admin'] : ['admin'];

  if (!allowed.includes(userRole)) {
    return { ok: false, status: 403, error: 'Forbidden' } as const;
  }

  return { ok: true, session } as const;
}
