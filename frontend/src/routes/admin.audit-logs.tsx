import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Shield, Activity, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { adminService, type AuditLog } from "@/services/adminService";

export const Route = createFileRoute("/admin/audit-logs")({
  head: () => ({ meta: [{ title: "Audit Logs — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute requireAdmin>
      <AuditLogsPage />
    </ProtectedRoute>
  ),
});

function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 30;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await adminService.getAuditLogs(page, limit);
        setLogs(res.logs);
        setTotal(res.total);
        setError(null); // Clear error state upon successful fetch
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load audit logs");
        toast.error("Failed to load audit logs");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page]);

  const totalPages = Math.ceil(total / limit);

  const actionColor = (action: string) => {
    if (action.includes("Login")) return "text-blue-600 bg-blue-50";
    if (action.includes("Vote")) return "text-green-600 bg-green-50";
    if (action.includes("Delete")) return "text-red-600 bg-red-50";
    if (action.includes("Create") || action.includes("Add")) return "text-purple-600 bg-purple-50";
    if (action.includes("Approve") || action.includes("Status")) return "text-amber-600 bg-amber-50";
    if (action.includes("Register")) return "text-teal-600 bg-teal-50";
    return "text-charcoal/70 bg-input-gray";
  };

  return (
    <AppShell>
      <section className="bg-maroon text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin</div>
          <h1 className="mt-1 serif-display text-3xl font-bold flex items-center gap-3">
            <Shield className="h-8 w-8" /> Audit Logs
          </h1>
          <p className="mt-1 text-white/75 text-sm">Complete activity trail for all system events.</p>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm flex items-center justify-between">
              <span>{error}</span>
              <Button size="sm" variant="ghost" className="hover:bg-red-100 text-red-700" onClick={() => { setError(null); setPage(1); }}>
                Retry
              </Button>
            </div>
          )}

          <div className="bg-white border border-border rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-charcoal/50">Loading audit logs…</div>
            ) : logs.length === 0 ? (
              <div className="p-12 text-center text-charcoal/50">No audit logs found.</div>
            ) : (
              <div className="divide-y divide-border/50">
                {logs.map((log) => (
                  <div key={log._id} className="px-5 py-4 flex items-start gap-4 hover:bg-input-gray/30 transition-colors">
                    <div className="h-10 w-10 rounded-full bg-maroon/10 text-maroon grid place-items-center shrink-0">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${actionColor(log.action)}`}>
                          {log.action}
                        </span>
                        {log.actor && (
                          <span className="text-xs text-charcoal/50">
                            by <span className="font-medium text-charcoal/80">{log.actor.name}</span>
                            {log.actor.studentId && ` (${log.actor.studentId})`}
                          </span>
                        )}
                      </div>
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <div className="mt-1 text-xs text-charcoal/40">
                          {Object.entries(log.metadata).filter(([k]) => k !== "ip" && k !== "userAgent").map(([k, v]) => (
                            <span key={k} className="mr-3">{k}: <span className="font-medium text-charcoal/60">{String(v)}</span></span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-charcoal/40 shrink-0">
                      {new Date(log.timestamp || log.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-charcoal/50">
                Page {page} of {totalPages} · {total} total entries
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
