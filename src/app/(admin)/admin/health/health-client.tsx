"use client";
import useSWR from "swr";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Settings, Server } from "lucide-react";

const f = (u: string) => fetch(u, { credentials: "include" }).then(r => r.json());

export default function HealthClient() {
  const { data: health } = useSWR("/api/admin/health", f, { refreshInterval: 5000 });
  const { data: config } = useSWR("/api/admin/config", f);

  const isHealthy = health?.ok === true;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* System Health */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-white/70" />
          <h3 className="font-medium">System Health</h3>
          {health && (
            <Badge
              variant={isHealthy ? "default" : "destructive"}
              className="ml-auto"
            >
              {isHealthy ? "Healthy" : "Degraded"}
            </Badge>
          )}
        </div>
        
        {health ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-white/50 text-xs mb-1">Total Check Time</div>
                <div className="font-mono">{health.totalMs}ms</div>
              </div>
              <div>
                <div className="text-white/50 text-xs mb-1">Timestamp</div>
                <div className="font-mono text-xs">{new Date(health.timestamp).toLocaleTimeString()}</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-xs text-white/50 uppercase tracking-wide">Service Status</div>
              {Object.entries(health.results || {}).map(([service, result]: [string, any]) => (
                <div key={service} className="flex items-center justify-between p-2 bg-black/20 rounded border border-white/5">
                  <div className="flex items-center gap-2">
                    <Server className="w-3 h-3" />
                    <span className="capitalize text-sm">{service}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {result.ok ? (
                      <>
                        <Badge variant="outline" className="text-xs text-green-400 border-green-400/30">
                          OK
                        </Badge>
                        {result.ms && (
                          <span className="text-xs text-white/40 font-mono">{result.ms}ms</span>
                        )}
                      </>
                    ) : (
                      <Badge variant="destructive" className="text-xs">
                        {result.error || "Error"}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-sm text-white/40">Loading health data...</div>
        )}
      </Card>

      {/* Runtime Config */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-white/70" />
          <h3 className="font-medium">Runtime Configuration</h3>
        </div>
        
        {config ? (
          <div className="space-y-4">
            {/* Features */}
            {config.features && (
              <div>
                <div className="text-xs text-white/50 uppercase tracking-wide mb-2">Features</div>
                <div className="space-y-1">
                  {Object.entries(config.features).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex items-center justify-between p-2 bg-black/20 rounded text-sm">
                      <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <Badge variant={value ? "default" : "secondary"} className="text-xs">
                        {value ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Environment */}
            {config.environment && (
              <div>
                <div className="text-xs text-white/50 uppercase tracking-wide mb-2">Services</div>
                <div className="space-y-1">
                  {Object.entries(config.environment).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex items-center justify-between p-2 bg-black/20 rounded text-sm">
                      <span className="uppercase">{key}</span>
                      <Badge variant={value ? "default" : "outline"} className="text-xs">
                        {value ? "Configured" : "Not configured"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Runtime */}
            {config.runtime && (
              <div>
                <div className="text-xs text-white/50 uppercase tracking-wide mb-2">Runtime Info</div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between p-2 bg-black/20 rounded">
                    <span>Node Version</span>
                    <span className="font-mono text-xs">{config.runtime.nodeVersion}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-black/20 rounded">
                    <span>Platform</span>
                    <span className="font-mono text-xs">{config.runtime.platform}</span>
                  </div>
                  {config.runtime.uptime && (
                    <div className="flex justify-between p-2 bg-black/20 rounded">
                      <span>Uptime</span>
                      <span className="font-mono text-xs">{Math.floor(config.runtime.uptime / 60)}m</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-white/40">Loading config data...</div>
        )}
      </Card>
    </div>
  );
}
