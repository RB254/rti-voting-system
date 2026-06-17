import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { toast } from "sonner";
import { BarChart3, Plus, Users, Vote } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useElections } from "@/context/ElectionContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminService } from "@/services/adminService";
import { User as UserType } from "@/context/AuthContext";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Kenya Railways Student Vote" }] }),
  component: () => <ProtectedRoute requireRole="admin"><AdminPage /></ProtectedRoute>,
});

function ElectionResultCard({ election }: { election: any }) {
  const { resultsFor } = useElections();
  const [results, setResults] = useState<Record<string, Record<string, number>>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    resultsFor(election.id).then(res => {
      if (mounted) {
        setResults(res);
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, [election.id, resultsFor]);

  if (loading) return null;

  const total = Object.values(results).reduce((sum, p) => sum + Object.values(p).reduce((a, b) => a + b, 0), 0);

  return (
    <div className="bg-white border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2">
        <h3 className="serif-display text-xl font-bold">{election.title}</h3>
        <span className="text-xs text-charcoal/50">{total} ballots</span>
      </div>
      <div className="mt-4 space-y-5">
        {election.positions.map((p: any) => {
          const tallies = results[p.id] ?? {};
          const positionTotal = Object.values(tallies).reduce((a, b) => a + b, 0);
          return (
            <div key={p.id}>
              <div className="text-xs uppercase tracking-widest text-charcoal/50 mb-2">{p.title}</div>
              <div className="space-y-2">
                {p.candidates.map((c: any) => {
                  const count = tallies[c.id] ?? 0;
                  const pct = positionTotal ? Math.round((count / positionTotal) * 100) : 0;
                  return (
                    <div key={c.id}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{c.name}</span>
                        <span className="text-charcoal/60">{count} · {pct}%</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-input-gray overflow-hidden">
                        <div className="h-full bg-terracotta transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UserManagement() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await adminService.updateUserStatus(id, newStatus);
      toast.success("Status updated");
      fetchUsers();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    try {
      await adminService.updateUserRole(id, newRole);
      toast.success("Role updated");
      fetchUsers();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  if (loading) return <div className="p-4 text-center text-charcoal/50">Loading users...</div>;

  return (
    <div className="bg-white border border-border rounded-2xl p-6 overflow-x-auto">
      <h2 className="serif-display text-xl font-bold mb-4">User Management</h2>
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead>
          <tr className="border-b border-border/50">
            <th className="pb-3 font-semibold text-charcoal/70">Student ID</th>
            <th className="pb-3 font-semibold text-charcoal/70">Name</th>
            <th className="pb-3 font-semibold text-charcoal/70">Role</th>
            <th className="pb-3 font-semibold text-charcoal/70">Status</th>
            <th className="pb-3 font-semibold text-charcoal/70">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/30">
          {users.map(u => (
            <tr key={u.id} className="hover:bg-black/[0.02]">
              <td className="py-3 pr-4 font-mono text-charcoal">{u.studentId}</td>
              <td className="py-3 pr-4">{u.name}</td>
              <td className="py-3 pr-4">
                <select 
                  className="bg-input-gray border border-border/50 rounded p-1 text-xs"
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                >
                  {["Super Admin", "Admin", "Election Manager", "Observer", "Voter", "student", "staff", "organization user"].map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </td>
              <td className="py-3 pr-4">
                <select 
                  className={`border border-border/50 rounded p-1 text-xs ${u.status === "Pending Approval" ? "bg-amber-100 text-amber-800" : u.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  value={u.status}
                  onChange={(e) => handleStatusChange(u.id, e.target.value)}
                >
                  <option value="Pending Approval">Pending</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </td>
              <td className="py-3 pr-4 text-xs">
                {u.status === "Pending Approval" && (
                  <button onClick={() => handleStatusChange(u.id, "Active")} className="text-green-600 font-medium hover:underline mr-2">Approve</button>
                )}
                {u.status !== "Suspended" && (
                  <button onClick={() => handleStatusChange(u.id, "Suspended")} className="text-red-600 font-medium hover:underline">Suspend</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminPage() {
  const { elections, votes, addElection } = useElections();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addElection({
      title: title.trim(),
      description: desc.trim() || "New election",
      opensAt: new Date(Date.now() + 86_400_000).toISOString(),
      closesAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      positions: [],
    });
    toast.success("Election declared");
    setTitle(""); setDesc("");
  };

  return (
    <AppShell>
      <section className="bg-maroon text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Step E · Admin console</div>
          <h1 className="mt-2 serif-display text-4xl font-bold">Returning Officer's workspace</h1>
          <p className="mt-2 text-white/75 max-w-2xl">
            Declare elections, configure candidates, and inspect anonymised aggregate results in real time.
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-6 md:grid-cols-3">
          {[
            { icon: Vote, label: "Elections", value: elections.length },
            { icon: Users, label: "Ballots cast", value: votes.length },
            { icon: BarChart3, label: "Active now", value: elections.filter((e) => e.status === "active").length },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-border rounded-2xl p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-maroon text-white grid place-items-center"><s.icon className="h-5 w-5" /></div>
              <div>
                <div className="text-xs uppercase tracking-widest text-charcoal/50">{s.label}</div>
                <div className="serif-display text-3xl font-bold">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="bg-white border border-border rounded-2xl p-6 sticky top-20">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-terracotta" />
                <h2 className="serif-display text-xl font-bold">Declare an election</h2>
              </div>
              <form onSubmit={submit} className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Title</label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="2027 Hostel Captains" className="bg-white mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Description</label>
                  <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className="bg-white mt-1" placeholder="Short brief for voters" />
                </div>
                <Button type="submit" className="w-full bg-terracotta hover:bg-amber-gold text-white">
                  Publish election
                </Button>
                <p className="text-xs text-charcoal/50">
                  After publishing, configure candidate fields per position.
                </p>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <h2 className="serif-display text-2xl font-bold">Aggregated, anonymised results</h2>
            {elections.filter((e) => e.positions.length > 0).map((e) => (
              <ElectionResultCard key={e.id} election={e} />
            ))}
            <div className="mt-8">
              <UserManagement />
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
