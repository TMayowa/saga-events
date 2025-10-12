import { ensureRole } from "@/lib/role-gate";
import EventsModerationClient from "./events-client";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";

export default async function EventsPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="Event Moderation"
        subtitle="Review, approve, or reject events"
      />
      <EventsModerationClient />
    </PageShell>
  );
}
