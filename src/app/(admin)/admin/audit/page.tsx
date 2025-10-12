import { ensureRole } from "@/lib/role-gate";
import AuditClient from "./audit-client";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";

export default async function AuditPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="Audit Logs"
        subtitle="View all administrative actions and system events"
      />
      <AuditClient />
    </PageShell>
  );
}
