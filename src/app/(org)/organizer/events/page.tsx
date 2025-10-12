import { ensureRole } from "@/lib/role-gate";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Plus } from "lucide-react";
import Link from "next/link";

export default async function OrganizerEventsPage() {
  await ensureRole("organizer");
  
  return (
    <PageShell>
      <PageHeader
        title="My Events"
        subtitle="Manage your organization's events"
        action={
          <Button asChild>
            <Link href="/organizer/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Link>
          </Button>
        }
      />
      
      <Card className="p-8 text-center">
        <Calendar className="w-16 h-16 mx-auto text-white/40 mb-4" />
        <h3 className="text-lg font-medium mb-2">Event Management Coming Soon</h3>
        <p className="text-white/60 max-w-md mx-auto mb-6">
          Organization-scoped event management endpoints are in development. 
          For now, you can create and manage events through the main dashboard.
        </p>
        <div className="flex gap-3 justify-center">
          <Button asChild variant="outline">
            <Link href="/organizer">Go to Dashboard</Link>
          </Button>
          <Button asChild>
            <Link href="/organizer/new">Create Event</Link>
          </Button>
        </div>
      </Card>
    </PageShell>
  );
}
