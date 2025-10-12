import { ensureRole } from "@/lib/role-gate";
import UsersClient from "./users-client";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";

export default async function AdminUsersPage() {
  const session = await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="User Management"
        subtitle="Manage user roles, permissions, and account status"
      />
      <UsersClient adminEmail={(session.user as any).email} />
    </PageShell>
  );
}
