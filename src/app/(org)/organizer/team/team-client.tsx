"use client";
import useSWR from "swr";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Users, UserPlus, Trash2, Shield } from "lucide-react";

const fetcher = (u: string) => fetch(u, { credentials: "include" }).then(r => r.json());

type OrgRole = "owner" | "admin" | "editor" | "viewer" | "support";

export default function TeamClient() {
  const [selectedOrg, setSelectedOrg] = useState<string>("");
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<OrgRole>("editor");
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());

  // Fetch user's organizers
  const { data: organizersData, isLoading: loadingOrgs } = useSWR("/api/organizers", fetcher);
  const organizers = organizersData?.organizers ?? [];

  // Set default org if not selected
  if (!selectedOrg && organizers.length > 0) {
    setSelectedOrg(organizers[0].slug);
  }

  // Fetch members for selected org
  const { data: membersData, mutate, isLoading: loadingMembers } = useSWR(
    selectedOrg ? `/api/organizers/${selectedOrg}/members` : null,
    fetcher
  );
  const members = membersData?.members ?? [];

  const setPending = (key: string, pending: boolean) => {
    setPendingActions(prev => {
      const next = new Set(prev);
      if (pending) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  async function addMember() {
    if (!userId.trim()) {
      toast.error("Please enter a user ID");
      return;
    }

    setPending("add", true);
    try {
      const r = await fetch(`/api/organizers/${selectedOrg}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId: userId.trim(), role })
      });
      const j = await r.json();

      if (!r.ok) {
        toast.error(j?.error || "Failed to add member");
        return;
      }

      toast.success("Member added successfully");
      setUserId("");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending("add", false);
    }
  }

  async function updateRole(memberId: string, newRole: OrgRole) {
    setPending(memberId, true);
    try {
      const member = members.find((m: any) => m.id === memberId);
      if (!member) return;

      const r = await fetch(`/api/organizers/${selectedOrg}/members/${member.user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: newRole })
      });
      const j = await r.json();

      if (!r.ok) {
        toast.error(j?.error || "Failed to update role");
        return;
      }

      toast.success("Role updated successfully");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(memberId, false);
    }
  }

  async function removeMember(memberId: string) {
    const member = members.find((m: any) => m.id === memberId);
    if (!member) return;

    if (!confirm(`Remove ${member.user.name || member.user.email} from the team?`)) {
      return;
    }

    setPending(memberId, true);
    try {
      const r = await fetch(`/api/organizers/${selectedOrg}/members/${member.user.id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const j = await r.json();

      if (!r.ok) {
        toast.error(j?.error || "Failed to remove member");
        return;
      }

      toast.success("Member removed successfully");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(memberId, false);
    }
  }

  if (loadingOrgs) {
    return (
      <div className="space-y-4">
        <Card className="p-4">
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    );
  }

  if (organizers.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Users className="w-12 h-12 mx-auto text-white/40 mb-4" />
        <h3 className="text-lg font-medium mb-2">No Organizations</h3>
        <p className="text-white/60 mb-4">You need to create an organization first to manage team members.</p>
        <Button asChild>
          <a href="/organizers">Create Organization</a>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Organization Selector */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm text-white/70">
          <Shield className="w-4 h-4" />
          <span>Select Organization</span>
        </div>
        <Select value={selectedOrg} onValueChange={setSelectedOrg}>
          <SelectTrigger>
            <SelectValue placeholder="Choose organization..." />
          </SelectTrigger>
          <SelectContent>
            {organizers.map((org: any) => (
              <SelectItem key={org.slug} value={org.slug}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      {/* Add Member Card */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm text-white/70">
          <UserPlus className="w-4 h-4" />
          <span>Add team member</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="User ID or email"
            value={userId}
            onChange={e => setUserId(e.target.value)}
            className="flex-1 min-w-[250px]"
          />
          <Select value={role} onValueChange={(v: OrgRole) => setRole(v)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="editor">Editor</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
              <SelectItem value="support">Support</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={addMember}
            disabled={pendingActions.has("add")}
            aria-busy={pendingActions.has("add")}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>
        <p className="text-xs text-white/40 mt-2">
          Enter the user's ID or email address. They must have an account to be added.
        </p>
      </Card>

      {/* Members Table */}
      <Card className="overflow-x-auto">
        <div className="p-4 border-b border-white/10">
          <h3 className="text-sm font-medium text-white/90">Team Members</h3>
          <p className="text-xs text-white/60 mt-1">
            {members.length} member{members.length !== 1 ? 's' : ''}
          </p>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-white/70 border-b border-white/10">
            <tr>
              <th className="p-4">Member</th>
              <th className="p-4">Role</th>
              <th className="p-4">Joined</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loadingMembers && (
              <>
                {[1, 2, 3].map(i => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="p-4"><Skeleton className="h-10 w-48" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="p-4"><Skeleton className="h-9 w-32 ml-auto" /></td>
                  </tr>
                ))}
              </>
            )}

            {!loadingMembers && members.map((m: any) => {
              const isPending = pendingActions.has(m.id);

              return (
                <tr key={m.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="p-4">
                    <div>
                      <div className="font-medium text-white/90">{m.user?.name ?? "—"}</div>
                      <div className="text-xs text-white/60">{m.user?.email}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={m.role === "owner" ? "default" : "secondary"}>
                      {m.role}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="text-white/70 text-xs">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <Select
                        onValueChange={(v: OrgRole) => updateRole(m.id, v)}
                        defaultValue={m.role}
                        disabled={isPending}
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="owner">Owner</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                          <SelectItem value="support">Support</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeMember(m.id)}
                        disabled={isPending}
                        aria-busy={isPending}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!loadingMembers && members.length === 0 && (
              <tr>
                <td className="p-8 text-center text-white/40" colSpan={4}>
                  No team members yet. Add your first member above!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
