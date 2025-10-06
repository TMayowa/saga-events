import { auth } from '@/lib/auth';

export async function requireRole(role: 'organizer' | 'admin') {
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
