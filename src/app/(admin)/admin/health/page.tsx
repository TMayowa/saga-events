import { ensureRole } from "@/lib/role-gate";
import HealthClient from "./health-client";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";

export default async function HealthPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="System Health & Configuration"
        subtitle="Monitor system health and view runtime configuration"
      />
      <HealthClient />
    </PageShell>
  );
}
