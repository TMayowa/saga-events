import { ensureRole } from "@/lib/role-gate";
import HealthClient from "./health-client";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default async function HealthPage() {
  await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="System Health & Configuration"
        description="Monitor system health and view runtime configuration"
      />
      <HealthClient />
    </PageShell>
  );
}
