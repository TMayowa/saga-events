import { ensureRole } from "@/lib/role-gate";
import AuditClient from "./audit-client";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default async function AuditPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="Audit Logs"
        description="View all administrative actions and system events"
      />
      <AuditClient />
    </PageShell>
  );
}
