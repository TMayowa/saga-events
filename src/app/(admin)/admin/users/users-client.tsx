"use client";
import useSWR from "swr";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ShieldCheck, ShieldAlert, Search } from "lucide-react";

const fetcher = (url: string) => fetch(url, { credentials: "include" }).then(r => r.json());

interface User {
  id: string;
  name: string | null;
  email: string;
  role: "attendee" | "organizer" | "admin";
  emailVerified: Date | null;
  suspendedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function UsersClient({ adminEmail }: { adminEmail: string }) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());
  
  const { data, isLoading, mutate } = useSWR(() => {
    const p = new URLSearchParams();
    if (query) p.set("query", query);
    if (roleFilter) p.set("role", roleFilter);
    return `/api/admin/users?${p.toString()}`;
  }, fetcher);

  const users: User[] = data?.users ?? [];

  const setPending = (userId: string, pending: boolean) => {
    setPendingActions(prev => {
      const next = new Set(prev);
      if (pending) next.add(userId);
      else next.delete(userId);
      return next;
    });
  };

  async function changeRole(id: string, nextRole: "attendee" | "organizer" | "admin", email: string) {
    if (email === adminEmail && nextRole !== "admin") {
      toast.error("You cannot change your own admin role");
      return;
    }
    
    setPending(id, true);
    try {
      const r = await fetch(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: nextRole })
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Failed to change role");
        return;
      }
      
      toast.success("Role updated successfully");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(id, false);
    }
  }

  async function suspend(id: string, email: string) {
    if (email === adminEmail) {
      toast.error("You cannot suspend your own account");
      return;
    }
    
    setPending(id, true);
    try {
      const r = await fetch(`/api/admin/users/${id}/suspend`, {
        method: "POST",
        credentials: "include"
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Failed to suspend user");
        return;
      }
      
      toast.success("User suspended");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(id, false);
    }
  }

  async function unsuspend(id: string) {
    setPending(id, true);
    try {
      const r = await fetch(`/api/admin/users/${id}/unsuspend`, {
        method: "POST",
        credentials: "include"
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Failed to unsuspend user");
        return;
      }
      
      toast.success("User unsuspended");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(id, false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="pl-9"
            />
          </div>
          <Select onValueChange={v => setRoleFilter(v === "all" ? undefined : v)} defaultValue="all">
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="attendee">Attendee</SelectItem>
              <SelectItem value="organizer">Organizer</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Users Table */}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-white/70 border-b border-white/10">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Email Verified</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <>
                {[1, 2, 3].map(i => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="p-4"><Skeleton className="h-10 w-48" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-12" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="p-4"><Skeleton className="h-9 w-32 ml-auto" /></td>
                  </tr>
                ))}
              </>
            )}
            
            {!isLoading && users.map((u) => {
              const isCurrentUser = u.email === adminEmail;
              const isPending = pendingActions.has(u.id);
              
              return (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {u.name ?? "—"}
                          {isCurrentUser && (
                            <Badge variant="outline" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="text-white/60 text-xs">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="p-4">
                    {u.emailVerified ? (
                      <div className="flex items-center gap-1 text-green-400">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-xs">Yes</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-white/40">
                        <ShieldAlert className="w-4 h-4" />
                        <span className="text-xs">No</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    {u.suspendedAt ? (
                      <Badge variant="destructive" className="text-xs">Suspended</Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs text-green-400 border-green-400/30">Active</Badge>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Select
                        onValueChange={(v) => changeRole(u.id, v as any, u.email)}
                        defaultValue={u.role}
                        disabled={isPending}
                      >
                        <SelectTrigger className="w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="attendee">Attendee</SelectItem>
                          <SelectItem value="organizer">Organizer</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      {u.suspendedAt ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => unsuspend(u.id)}
                          disabled={isPending}
                          aria-busy={isPending}
                        >
                          Unsuspend
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => suspend(u.id, u.email)}
                          disabled={isPending}
                          aria-busy={isPending}
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            
            {!isLoading && users.length === 0 && (
              <tr>
                <td className="p-8 text-center text-white/40" colSpan={5}>
                  No users found matching your criteria
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      
      {!isLoading && users.length > 0 && (
        <div className="text-sm text-white/40 text-center">
          Showing {users.length} user{users.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
