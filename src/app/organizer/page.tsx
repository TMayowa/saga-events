import { prisma } from '@/lib/db';
import Link from 'next/link';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Building2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function OrganizerDashboard() {
  const orgs = await prisma.organizer.findMany({ include: { events: true } });
  
  return (
    <PageShell>
      <PageHeader
        title="Organizer Dashboard"
        description="Manage your organizations and events"
      />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Quick Actions */}
        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Create and manage your events</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/organizer/new">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Create Event
              </Button>
            </Link>
            <Link href="/organizers">
              <Button variant="outline" className="gap-2">
                <Building2 className="w-4 h-4" />
                Manage Organizers
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Organizations List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Organizations</h2>
          
          {orgs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Building2 className="w-12 h-12 mx-auto mb-4 text-white/40" />
                <p className="text-white/60 mb-4">No organizers yet. Create one to start hosting events!</p>
                <Link href="/organizers">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    Create Organizer Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            orgs.map((org) => (
              <Card key={org.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{org.name}</CardTitle>
                      <CardDescription className="mt-1">
                        <code className="text-xs bg-white/5 px-2 py-1 rounded">@{org.slug}</code>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-white/60">
                      <Calendar className="w-4 h-4" />
                      {org.events.length} {org.events.length === 1 ? 'event' : 'events'}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {org.events.length > 0 ? (
                    <ul className="space-y-2">
                      {org.events.map((event) => (
                        <li key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition">
                          <div>
                            <Link href={`/event/${event.id}`} className="font-medium hover:text-blue-400 transition">
                              {event.title}
                            </Link>
                            <p className="text-sm text-white/60 mt-1">
                              {new Date(event.startTs).toLocaleString()} • {event.status}
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs ${
                            event.status === 'published' ? 'bg-green-500/20 text-green-400' :
                            event.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {event.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-white/60 text-center py-4">
                      No events yet. Create your first event!
                    </p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
}
