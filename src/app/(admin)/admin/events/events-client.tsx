"use client";
import useSWR from "swr";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { CheckCircle2, XCircle, ListChecks } from "lucide-react";

const fetcher = (u: string) => fetch(u, { credentials: "include" }).then(r => r.json());

export default function EventsModerationClient() {
  const [ids, setIds] = useState<string>("");
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());
  
  // Load rejected events for review
  const { data, mutate, isLoading } = useSWR("/api/events?status=rejected", fetcher);
  const rejected = data?.events ?? [];

  const setPending = (eventId: string, pending: boolean) => {
    setPendingActions(prev => {
      const next = new Set(prev);
      if (pending) next.add(eventId);
      else next.delete(eventId);
      return next;
    });
  };

  async function bulkApprove() {
    const list = ids.split(",").map(s => s.trim()).filter(Boolean);
    if (list.length === 0) {
      toast.error("Provide comma-separated event IDs");
      return;
    }

    try {
      const r = await fetch("/api/admin/events/bulk-approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: list })
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Bulk approve failed");
        return;
      }
      
      toast.success(`Approved ${j.count} event(s)`);
      setIds("");
      mutate();
    } catch (error) {
      toast.error("Network error");
    }
  }

  async function approveEvent(eventId: string) {
    setPending(eventId, true);
    try {
      const r = await fetch(`/api/admin/events/${eventId}/approve`, {
        method: "POST",
        credentials: "include"
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Failed to approve event");
        return;
      }
      
      toast.success("Event approved");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(eventId, false);
    }
  }

  async function rejectEvent(eventId: string, reason?: string) {
    setPending(eventId, true);
    try {
      const r = await fetch(`/api/admin/events/${eventId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason })
      });
      const j = await r.json();
      
      if (!r.ok) {
        toast.error(j?.error || "Failed to reject event");
        return;
      }
      
      toast.success("Event rejected");
      mutate();
    } catch (error) {
      toast.error("Network error");
    } finally {
      setPending(eventId, false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Bulk Approve Card */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm text-white/70">
          <ListChecks className="w-4 h-4" />
          <span>Bulk approve events</span>
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Enter event IDs separated by commas..."
            value={ids}
            onChange={(e) => setIds(e.target.value)}
            className="flex-1"
          />
          <Button onClick={bulkApprove} className="whitespace-nowrap">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Approve All
          </Button>
        </div>
        <p className="text-xs text-white/40 mt-2">
          Example: event-id-1, event-id-2, event-id-3
        </p>
      </Card>

      {/* Rejected Events Table */}
      <Card className="overflow-x-auto">
        <div className="p-4 border-b border-white/10">
          <h3 className="text-sm font-medium text-white/90">Rejected Events</h3>
          <p className="text-xs text-white/60 mt-1">Events that have been rejected and may need review</p>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-white/70 border-b border-white/10">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Status</th>
              <th className="p-4">Rejection Reason</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <>
                {[1, 2, 3].map(i => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="p-4"><Skeleton className="h-8 w-64" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-48" /></td>
                    <td className="p-4"><Skeleton className="h-9 w-24 ml-auto" /></td>
                  </tr>
                ))}
              </>
            )}
            
            {!isLoading && rejected.map((e: any) => {
              const isPending = pendingActions.has(e.id);
              
              return (
                <tr key={e.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="p-4">
                    <div className="font-medium text-white/90">{e.title}</div>
                    <div className="text-xs text-white/50 font-mono">{e.id.slice(0, 16)}...</div>
                  </td>
                  <td className="p-4">
                    <Badge variant="destructive" className="text-xs">
                      {e.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="text-white/70 max-w-md truncate">
                      {e.rejectionReason ?? "—"}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => approveEvent(e.id)}
                        disabled={isPending}
                        aria-busy={isPending}
                        className="text-green-400 hover:text-green-300"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            
            {!isLoading && rejected.length === 0 && (
              <tr>
                <td className="p-8 text-center text-white/40" colSpan={4}>
                  No rejected events found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {!isLoading && rejected.length > 0 && (
        <div className="text-sm text-white/40 text-center">
          {rejected.length} rejected event{rejected.length !== 1 ? 's' : ''} pending review
        </div>
      )}
    </div>
  );
}
