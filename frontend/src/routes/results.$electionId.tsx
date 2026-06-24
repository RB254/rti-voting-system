import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { BarChart3, Trophy, Users, TrendingUp, ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { electionService } from "@/services/electionService";
import { voteService } from "@/services/voteService";
import type { Election } from "@/context/ElectionContext";

export const Route = createFileRoute("/results/$electionId")({
  head: () => ({ meta: [{ title: "Election Results — RTI Vote Connect" }] }),
  component: ResultsPage,
});

function ResultsPage() {
  const { electionId } = Route.useParams();
  const { user } = useAuth();
  const [election, setElection] = useState<Election | null>(null);
  const [results, setResults] = useState<Record<string, Record<string, number>>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showToast = false) => {
    try {
      const [e, r] = await Promise.all([
        electionService.getElectionById(electionId),
        voteService.getResults(electionId),
      ]);
      setElection(e);
      setResults(r);
      if (showToast) toast.success("Results refreshed");
    } catch {
      toast.error("Failed to load results");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, [electionId]);

  // Auto-refresh for active elections
  useEffect(() => {
    if (election?.status !== "active") return;
    const interval = setInterval(() => loadData(), 15000);
    return () => clearInterval(interval);
  }, [election?.status]);

  const refresh = () => {
    setRefreshing(true);
    loadData(true);
  };

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center">
          <div className="h-8 w-8 rounded-full border-4 border-maroon border-t-transparent animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!election) {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center text-center">
          <div>
            <h1 className="text-2xl font-bold">Election not found</h1>
            <Link to="/dashboard"><Button className="mt-4">Back to Dashboard</Button></Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="bg-maroon text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Link to="/dashboard" className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {election.status === "active" && (
                  <span className="flex items-center gap-1 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" /> LIVE
                  </span>
                )}
                <span className="text-xs uppercase tracking-widest text-amber-gold font-semibold">
                  {election.status === "active" ? "Live Results" : "Final Results"}
                </span>
              </div>
              <h1 className="serif-display text-4xl font-bold">{election.title}</h1>
              <p className="mt-1 text-white/75 text-sm">{election.description}</p>
            </div>
            <Button
              variant="outline"
              className="text-white border-white/30 hover:bg-white/10 gap-2 shrink-0"
              onClick={refresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {election.positions.map((pos) => {
            const posResults = results[pos.id] || {};
            const totalVotes = Object.values(posResults).reduce((a, b) => a + b, 0);
            const sorted = [...pos.candidates]
              .map((c) => ({ ...c, votes: posResults[c.id] || 0 }))
              .sort((a, b) => b.votes - a.votes);
            const maxVotes = sorted.length > 0 ? sorted[0].votes : 0;

            return (
              <div key={pos.id} className="bg-white border border-border rounded-2xl overflow-hidden">
                <div className="px-6 py-4 bg-input-gray/50 border-b border-border flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-lg">{pos.title}</h2>
                    <p className="text-xs text-charcoal/50">{totalVotes} total votes</p>
                  </div>
                  {election.status !== "active" && sorted.length > 0 && sorted[0].votes > 0 && (
                    <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5">
                      <Trophy className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-semibold text-green-700">{sorted[0].name}</span>
                    </div>
                  )}
                </div>
                <div className="p-6 space-y-4">
                  {sorted.length === 0 ? (
                    <p className="text-charcoal/40 text-sm italic">No candidates in this position.</p>
                  ) : (
                    sorted.map((c, i) => {
                      const pct = totalVotes > 0 ? Math.round((c.votes / totalVotes) * 100) : 0;
                      const isLeading = i === 0 && c.votes > 0;
                      const colors = ["#A61A11", "#E0663B", "#E68A19", "#7A1C1C", "#5B5B5B"];
                      const barColor = colors[i % colors.length];

                      return (
                        <div key={c.id} className={`rounded-xl p-4 transition-all ${isLeading ? "bg-green-50/50 border border-green-200" : "border border-border/50"}`}>
                          <div className="flex items-center gap-4">
                            <div className={`h-12 w-12 rounded-full grid place-items-center text-white text-sm font-bold shrink-0 ${isLeading ? "bg-green-600" : "bg-maroon/80"}`}>
                              {c.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">{c.name}</span>
                                {isLeading && (
                                  <span className="text-[10px] uppercase tracking-widest font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded">
                                    {election.status === "active" ? "LEADING" : "WINNER"}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-charcoal/50">{c.course}</p>
                              <div className="mt-2 h-3 bg-input-gray rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-1000 ease-out"
                                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                                />
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-2xl font-bold serif-display">{c.votes}</div>
                              <div className="text-xs text-charcoal/50">{pct}%</div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}

          {election.status === "active" && (
            <div className="text-center text-xs text-charcoal/40">
              Results auto-refresh every 15 seconds while the election is active.
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
