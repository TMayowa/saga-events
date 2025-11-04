import { prisma } from '@/lib/db';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/empty-state';
import EventCard from '@/components/EventCard';
import { Calendar, LogIn, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function MyEventsPage() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return (
        <PageShell>
          <PageHeader
            title="My Events"
            description="Events you're attending"
          />
          <EmptyState
            icon={LogIn}
            title="Sign in required"
            description="Please sign in to see your events"
            action={{
              label: 'Sign In',
              href: '/api/auth/signin'
            }}
          />
        </PageShell>
      );
    }
    
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    
    if (!user) {
      return (
        <PageShell>
          <PageHeader
            title="My Events"
            description="Events you're attending"
          />
          <EmptyState
            icon={LogIn}
            title="Sign in required"
            description="Please sign in to see your events"
            action={{
              label: 'Sign In',
              href: '/api/auth/signin'
            }}
          />
        </PageShell>
      );
    }
    
    const rsvps = await prisma.rSVP.findMany({ 
      where: { userId: user.id }, 
      include: { event: { include: { venue: true } } }, 
      orderBy: { event: { startTs: 'asc' } } 
    });
    
    return (
      <PageShell>
        <PageHeader
          title="My Events"
          description="Events you marked as Going or Interested"
          action={
            <Link href="/explore">
              <Button variant="outline">Find More Events</Button>
            </Link>
          }
        />
        
        {rsvps.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events yet"
            description="Explore what's happening this week and RSVP to events you like"
            action={{
              label: 'Explore Events',
              href: '/explore'
            }}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rsvps.map((r) => (
              <div key={r.id} className="relative">
                {r.state && (
                  <div className="absolute top-2 right-2 z-10">
                    <Badge variant={r.state === 'going' ? 'success' : 'secondary'}>
                      {r.state.toUpperCase()}
                    </Badge>
                  </div>
                )}
                <EventCard 
                  event={r.event} 
                  isRSVPed={true}
                />
              </div>
            ))}
          </div>
        )}
      </PageShell>
    );
  } catch (error) {
    console.error('Error loading events:', error);
    return (
      <PageShell>
        <PageHeader
          title="My Events"
          description="Events you're attending"
        />
        <EmptyState
          icon={AlertCircle}
          title="Error loading events"
          description="Something went wrong. Please try again later."
        />
      </PageShell>
    );
  }
}
