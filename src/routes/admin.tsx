import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BarChart3, Plus, Users, Vote } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useElections } from "@/context/ElectionContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Kenya Railways Student Vote" }] }),
  component: () => <ProtectedRoute requireRole="admin"><AdminPage /></ProtectedRoute>,
});

function AdminPage() {
  const { elections, votes, addElection, resultsFor } = useElections();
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
            {elections.filter((e) => e.positions.length > 0).map((e) => {
              const results = resultsFor(e.id);
              const total = Object.values(results).reduce((sum, p) => sum + Object.values(p).reduce((a, b) => a + b, 0), 0);
              return (
                <div key={e.id} className="bg-white border border-border rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="serif-display text-xl font-bold">{e.title}</h3>
                    <span className="text-xs text-charcoal/50">{total} ballots</span>
                  </div>
                  <div className="mt-4 space-y-5">
                    {e.positions.map((p) => {
                      const tallies = results[p.id] ?? {};
                      const positionTotal = Object.values(tallies).reduce((a, b) => a + b, 0);
                      return (
                        <div key={p.id}>
                          <div className="text-xs uppercase tracking-widest text-charcoal/50 mb-2">{p.title}</div>
                          <div className="space-y-2">
                            {p.candidates.map((c) => {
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
            })}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
