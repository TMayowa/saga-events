import { ensureRole } from "@/lib/role-gate";
import TeamClient from "./team-client";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";

export default async function TeamPage() {
  await ensureRole("organizer");
  
  return (
    <PageShell>
      <PageHeader
        title="Team Management"
        subtitle="Manage your organization's team members and permissions"
      />
      <TeamClient />
    </PageShell>
  );
}
