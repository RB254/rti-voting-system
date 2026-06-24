import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  BarChart3, Users, Vote, Clock, CheckCircle2, AlertTriangle,
  Plus, Trash2, Edit3, ChevronRight, Activity, FileText, Shield, Settings
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { useElections } from "@/context/ElectionContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { adminService, type DashboardStats, type AuditLog } from "@/services/adminService";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Dashboard — RTI Vote Connect" }] }),
  component: AdminPage,
});

function StatCard({ icon: Icon, label, value, sub, color = "maroon" }: any) {
  const colors: Record<string, string> = {
    maroon: "bg-maroon text-white",
    green: "bg-green-600 text-white",
    amber: "bg-amber-500 text-white",
    red: "bg-red-600 text-white",
    blue: "bg-blue-600 text-white",
  };
  return (
    <div className="bg-white border border-border rounded-2xl p-5 flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl grid place-items-center shrink-0 ${colors[color]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-charcoal/50">{label}</div>
        <div className="serif-display text-3xl font-bold">{value}</div>
        {sub && <div className="text-xs text-charcoal/50 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

function AdminPage() {
  const { elections, refreshElections } = useElections();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await adminService.getDashboardStats();
        setStats(s);
        setLogs(s.recentActivity || []);
      } catch {
        toast.error("Failed to load dashboard stats");
      } finally {
        setStatsLoading(false);
      }
    };
    load();
    refreshElections();
  }, []);

  const handleStatusChange = async (electionId: string, status: string) => {
    try {
      await adminService.updateElectionStatus(electionId, status);
      toast.success(`Election marked as ${status}`);
      refreshElections();
      const s = await adminService.getDashboardStats();
      setStats(s);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    }
  };

  const handleDeleteElection = async (electionId: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This will also remove all votes.`)) return;
    try {
      await adminService.deleteElection(electionId);
      toast.success("Election deleted");
      refreshElections();
    } catch {
      toast.error("Delete failed");
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      active: "bg-green-100 text-green-700 border border-green-200",
      upcoming: "bg-amber-100 text-amber-700 border border-amber-200",
      completed: "bg-gray-100 text-gray-600 border border-gray-200",
      "results pending": "bg-indigo-100 text-indigo-700 border border-indigo-200",
      "results published": "bg-teal-100 text-teal-700 border border-teal-200",
      archived: "bg-purple-100 text-purple-700 border border-purple-200",
    };
    return map[status] || "bg-gray-100 text-gray-600";
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="bg-maroon text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin Console</div>
          <h1 className="mt-2 serif-display text-4xl font-bold">Returning Officer's Workspace</h1>
          <p className="mt-2 text-white/75">Manage elections, voters, candidates, and view live results.</p>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {statsLoading ? (
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white border border-border rounded-2xl p-5 h-24 animate-pulse" />
              ))}
            </div>
          ) : stats ? (
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              <StatCard icon={Vote} label="Total Elections" value={stats.elections.total} color="maroon" />
              <StatCard icon={Activity} label="Active Now" value={stats.elections.active} color="green" />
              <StatCard icon={CheckCircle2} label="Completed" value={stats.elections.completed} color="blue" />
              <StatCard icon={Clock} label="Upcoming" value={stats.elections.upcoming} color="amber" />
              <StatCard icon={Users} label="Registered Users" value={stats.users.total} color="maroon" />
              <StatCard icon={CheckCircle2} label="Approved Voters" value={stats.users.active} color="green" />
              <StatCard icon={AlertTriangle} label="Pending Approval" value={stats.users.pending} sub="Needs attention" color="amber" />
              <StatCard icon={BarChart3} label="Ballots Cast" value={stats.votes.total} sub={`${stats.turnout}% turnout`} color="blue" />
            </div>
          ) : null}
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { to: "/admin/elections", icon: Vote, label: "Manage Elections", desc: "Create, edit, open, close" },
              { to: "/admin/users", icon: Users, label: "User Management", desc: "Approve, suspend, delete" },
              { to: "/admin/reports", icon: FileText, label: "Reports", desc: "PDF, Excel, CSV exports" },
              { to: "/admin/audit-logs", icon: Shield, label: "Audit Logs", desc: "Full activity trail" },
              { to: "/admin/settings", icon: Settings, label: "System Settings", desc: "Configure rules & policies" },
            ].map(({ to, icon: Icon, label, desc }) => (
              <Link key={to} to={to as any} className="block outline-none">
                <div className="bg-white border border-border rounded-2xl p-4 hover:border-maroon hover:shadow-sm transition-all cursor-pointer group h-full">
                  <Icon className="h-6 w-6 text-maroon mb-2" />
                  <div className="font-semibold text-sm group-hover:text-maroon transition-colors">{label}</div>
                  <div className="text-xs text-charcoal/50 mt-0.5">{desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Elections List */}
      <section className="pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="serif-display text-2xl font-bold">Elections</h2>
            <Link to="/admin/elections">
              <Button size="sm" className="bg-maroon hover:bg-maroon-deep text-white gap-2">
                <Plus className="h-4 w-4" /> New Election
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {elections.length === 0 ? (
              <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center text-charcoal/50">
                No elections yet. Create your first election.
              </div>
            ) : (
              elections.slice(0, 5).map((e) => (
                <div key={e.id} className="bg-white border border-border rounded-2xl p-5 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded ${statusBadge(e.status)}`}>
                        {e.status}
                      </span>
                      <h3 className="font-semibold truncate">{e.title}</h3>
                    </div>
                    <p className="text-xs text-charcoal/50 mt-0.5">
                      {e.positions.length} positions · Closes {new Date(e.closesAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    {e.status === "upcoming" && (
                      <Button size="sm" variant="outline" className="text-green-700 border-green-200 hover:bg-green-50" onClick={() => handleStatusChange(e.id, "active")}>
                        Open
                      </Button>
                    )}
                    {e.status === "active" && (
                      <Button size="sm" variant="outline" className="text-red-700 border-red-200 hover:bg-red-50" onClick={() => handleStatusChange(e.id, "results pending")}>
                        Close
                      </Button>
                    )}
                    {e.status === "results pending" && (
                      <Button size="sm" variant="outline" className="text-indigo-700 border-indigo-200 hover:bg-indigo-50" onClick={() => handleStatusChange(e.id, "results published")}>
                        Publish
                      </Button>
                    )}
                    {e.status === "results published" && (
                      <Button size="sm" variant="outline" className="text-gray-700 border-gray-200 hover:bg-gray-50" onClick={() => handleStatusChange(e.id, "archived")}>
                        Archive
                      </Button>
                    )}
                    <Link to="/admin/elections/$id" params={{ id: e.id }}>
                      <Button size="sm" variant="ghost"><Edit3 className="h-4 w-4" /></Button>
                    </Link>
                    <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDeleteElection(e.id, e.title)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            {elections.length > 5 && (
              <Link to="/admin/elections">
                <Button variant="outline" className="w-full">View all {elections.length} elections <ChevronRight className="h-4 w-4" /></Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      {logs.length > 0 && (
        <section className="pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="serif-display text-2xl font-bold">Recent Activity</h2>
              <Link to="/admin/audit-logs">
                <Button variant="ghost" size="sm">View all <ChevronRight className="h-4 w-4" /></Button>
              </Link>
            </div>
            <div className="bg-white border border-border rounded-2xl divide-y divide-border/50">
              {logs.slice(0, 8).map((log) => (
                <div key={log._id} className="px-5 py-3 flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-maroon/10 text-maroon grid place-items-center shrink-0 mt-0.5">
                    <Activity className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm">{log.action}</span>
                    {log.actor && (
                      <span className="text-charcoal/50 text-xs ml-2">by {log.actor.name}</span>
                    )}
                    <div className="text-xs text-charcoal/40 mt-0.5">
                      {new Date(log.timestamp || log.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </AppShell>
  );
}
