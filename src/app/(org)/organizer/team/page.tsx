import { ensureRole } from "@/lib/role-gate";
import TeamClient from "./team-client";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default async function TeamPage() {
  await ensureRole("organizer");
  
  return (
    <PageShell>
      <PageHeader
        title="Team Management"
        description="Manage your organization's team members and permissions"
      />
      <TeamClient />
    </PageShell>
  );
}
