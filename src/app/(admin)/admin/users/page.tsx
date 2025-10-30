import { ensureRole } from "@/lib/role-gate";
import UsersClient from "./users-client";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default async function AdminUsersPage() {
  const session = await ensureRole("admin");
  
  return (
    <PageShell>
      <PageHeader
        title="User Management"
        description="Manage user roles, permissions, and account status"
      />
      <UsersClient adminEmail={(session.user as any).email} />
    </PageShell>
  );
}
