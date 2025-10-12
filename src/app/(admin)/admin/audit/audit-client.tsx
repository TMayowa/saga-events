"use client";
import useSWR from "swr";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter, Clock } from "lucide-react";

const fetcher = (u: string) => fetch(u, { credentials: "include" }).then(r => r.json());

export default function AuditClient() {
  const [action, setAction] = useState("");
  const [actor, setActor] = useState("");
  
  const q = new URLSearchParams();
  if (action) q.set("action", action);
  if (actor) q.set("actorEmail", actor);
  
  const { data, isLoading } = useSWR(`/api/admin/audit?take=50&${q.toString()}`, fetcher);
  const logs = data?.logs ?? [];

  const getActionColor = (action: string) => {
    if (action.includes("APPROVED") || action.includes("UNSUSPEND")) return "text-green-400";
    if (action.includes("REJECTED") || action.includes("SUSPEND")) return "text-red-400";
    if (action.includes("CHANGED") || action.includes("UPDATED")) return "text-blue-400";
    return "text-white/70";
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm text-white/70">
          <Filter className="w-4 h-4" />
          <span>Filter logs</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Filter by action (e.g., user.role.changed)"
            value={action}
            onChange={e => setAction(e.target.value)}
            className="flex-1 min-w-[250px]"
          />
          <Input
            placeholder="Filter by actor email"
            value={actor}
            onChange={e => setActor(e.target.value)}
            className="flex-1 min-w-[250px]"
          />
        </div>
      </Card>

      {/* Audit Logs Table */}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-white/70 border-b border-white/10">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Entity</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <>
                {[1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="p-4"><Skeleton className="h-8 w-40" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-48" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="p-4"><Skeleton className="h-12 w-full" /></td>
                  </tr>
                ))}
              </>
            )}
            
            {!isLoading && logs.map((log: any) => (
              <tr key={log.id} className="border-b border-white/5 hover:bg-white/5 transition">
                <td className="p-4">
                  <div className="flex items-center gap-2 text-white/90">
                    <Clock className="w-3 h-3 text-white/40" />
                    <div>
                      <div className="font-mono text-xs">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </div>
                      <div className="font-mono text-xs text-white/60">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <Badge variant="outline" className={getActionColor(log.action)}>
                    {log.action}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="text-white/90">{log.actorEmail ?? "system"}</div>
                  {log.actorId && (
                    <div className="text-xs text-white/40 font-mono">{log.actorId.slice(0, 8)}...</div>
                  )}
                </td>
                <td className="p-4">
                  <div className="text-white/90">{log.entityType}</div>
                  <div className="text-xs text-white/40 font-mono">{log.entityId.slice(0, 12)}...</div>
                </td>
                <td className="p-4">
                  <details className="cursor-pointer group">
                    <summary className="text-white/60 hover:text-white/90 transition list-none">
                      <span className="group-open:hidden">Show details →</span>
                      <span className="hidden group-open:inline">Hide details ↓</span>
                    </summary>
                    <pre className="mt-2 text-xs whitespace-pre-wrap bg-black/20 p-3 rounded border border-white/10 max-w-lg overflow-x-auto">
                      {JSON.stringify(log.metadata ?? {}, null, 2)}
                    </pre>
                  </details>
                </td>
              </tr>
            ))}
            
            {!isLoading && logs.length === 0 && (
              <tr>
                <td className="p-8 text-center text-white/40" colSpan={5}>
                  No audit logs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {!isLoading && logs.length > 0 && (
        <div className="text-sm text-white/40 text-center">
          Showing {logs.length} log entr{logs.length !== 1 ? 'ies' : 'y'}
        </div>
      )}
    </div>
  );
}
