import { prisma } from '@/lib/db';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/empty-state';
import EventCard from '@/components/EventCard';
import { Bookmark, LogIn } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function SavedPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return (
      <PageShell>
        <PageHeader
          title="Saved Events"
          description="Your bookmarked events"
        />
        <EmptyState
          icon={LogIn}
          title="Sign in required"
          description="Please sign in to see your saved events"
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
          title="Saved Events"
          description="Your bookmarked events"
        />
        <EmptyState
          icon={LogIn}
          title="Sign in required"
          description="Please sign in to see your saved events"
          action={{
            label: 'Sign In',
            href: '/api/auth/signin'
          }}
        />
      </PageShell>
    );
  }
  
  const saved = await prisma.save.findMany({ 
    where: { userId: user.id }, 
    include: { event: { include: { venue: true } } } 
  });
  
  return (
    <PageShell>
      <PageHeader
        title="Saved Events"
        description="Your bookmarked events for later"
        action={
          <Link href="/explore">
            <Button variant="outline">Explore Events</Button>
          </Link>
        }
      />
      
      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved events yet"
          description="Start exploring and bookmark events you like to see them here"
          action={{
            label: 'Explore Events',
            href: '/explore'
          }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((s) => (
            <EventCard 
              key={s.id} 
              event={s.event} 
              isSaved={true}
            />
          ))}
        </div>
      )}
    </PageShell>
  );
}
