import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, CheckCircle2, Clock, ArrowRight, Vote } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useElections, type ElectionStatus } from "@/context/ElectionContext";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Kenya Railways Student Vote" }] }),
  component: () => <ProtectedRoute><Dashboard /></ProtectedRoute>,
});

const STATUS_META: Record<ElectionStatus, { label: string; cls: string }> = {
  active: { label: "Voting open", cls: "bg-terracotta text-white" },
  upcoming: { label: "Upcoming", cls: "bg-amber-gold/15 text-amber-gold border border-amber-gold/30" },
  completed: { label: "Closed", cls: "bg-input-gray text-charcoal/60" },
};

function Dashboard() {
  const { user } = useAuth();
  const { elections } = useElections();

  const groups: Record<ElectionStatus, typeof elections> = {
    active: elections.filter((e) => e.status === "active"),
    upcoming: elections.filter((e) => e.status === "upcoming"),
    completed: elections.filter((e) => e.status === "completed"),
  };

  return (
    <AppShell>
      <section className="bg-maroon text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Step C · Voter dashboard</div>
          <h1 className="mt-2 serif-display text-4xl sm:text-5xl font-bold">Hello, {user?.name?.split(" ")[0]}.</h1>
          <p className="mt-2 text-white/80 max-w-2xl">
            You have <span className="text-amber-gold font-semibold">{groups.active.length}</span> active election{groups.active.length === 1 ? "" : "s"} awaiting your ballot.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          {(["active", "upcoming", "completed"] as ElectionStatus[]).map((status) => (
            <div key={status}>
              <div className="flex items-center gap-3 mb-4">
                {status === "active" && <Vote className="h-5 w-5 text-terracotta" />}
                {status === "upcoming" && <Clock className="h-5 w-5 text-amber-gold" />}
                {status === "completed" && <CheckCircle2 className="h-5 w-5 text-charcoal/40" />}
                <h2 className="serif-display text-2xl font-bold capitalize">{status} elections</h2>
                <span className="text-xs text-charcoal/50">({groups[status].length})</span>
              </div>
              {groups[status].length === 0 ? (
                <div className="bg-white border border-dashed border-border rounded-xl p-8 text-sm text-charcoal/50">
                  Nothing here yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {groups[status].map((e) => {
                    const voted = user?.hasVotedIn.includes(e.id);
                    const meta = STATUS_META[e.status];
                    return (
                      <div key={e.id} className="bg-white border border-border rounded-2xl p-6 flex flex-col hover:border-maroon transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-1 rounded ${meta.cls}`}>{meta.label}</span>
                          {voted && (
                            <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-1 rounded bg-green-100 text-green-700 border border-green-200">
                              Ballot cast
                            </span>
                          )}
                        </div>
                        <h3 className="serif-display text-xl font-bold mt-3">{e.title}</h3>
                        <p className="mt-1 text-sm text-charcoal/60 flex-1">{e.description}</p>
                        <div className="mt-4 flex items-center gap-2 text-xs text-charcoal/50">
                          <Calendar className="h-3.5 w-3.5" />
                          Closes {new Date(e.closesAt).toLocaleDateString()}
                        </div>
                        <div className="mt-5">
                          {e.status === "active" && !voted ? (
                            <Link to="/vote/$electionId" params={{ electionId: e.id }}>
                              <Button className="w-full bg-terracotta hover:bg-amber-gold text-white">
                                Cast vote <ArrowRight className="h-4 w-4" />
                              </Button>
                            </Link>
                          ) : e.status === "active" && voted ? (
                            <Button disabled className="w-full" variant="outline">Already voted</Button>
                          ) : (
                            <Button disabled className="w-full" variant="outline">
                              {e.status === "upcoming" ? "Opens soon" : "Closed"}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
