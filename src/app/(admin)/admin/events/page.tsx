import { ensureRole } from "@/lib/role-gate";
import EventsModerationClient from "./events-client";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default async function EventsPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="Event Moderation"
        description="Review, approve, or reject events"
      />
      <EventsModerationClient />
    </PageShell>
  );
}
