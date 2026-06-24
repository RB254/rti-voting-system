import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Vote, Clock, CheckCircle2, AlertTriangle, BarChart3, Calendar,
  User, Shield, ArrowRight, Eye
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth, isAdminRole } from "@/context/AuthContext";
import { useElections } from "@/context/ElectionContext";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  ),
});

function DashboardPage() {
  const { user } = useAuth();
  const { elections, loading } = useElections();

  if (!user) return null;

  const active = elections.filter((e) => e.status === "active");
  const upcoming = elections.filter((e) => e.status === "upcoming");
  const completed = elections.filter((e) => e.status === "completed");
  const hasVoted = (id: string) => user.hasVotedIn?.includes(id);

  return (
    <AppShell>
      {/* Header */}
      <section className="bg-maroon text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-white/10 grid place-items-center text-2xl font-bold">
              {user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div>
              <h1 className="serif-display text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}</h1>
              <div className="flex items-center gap-3 mt-1 text-white/70 text-sm">
                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {user.studentId}</span>
                <span className="flex items-center gap-1"><Shield className="h-3.5 w-3.5" /> {user.role}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${user.status === "Active" ? "bg-green-500/20 text-green-300" : "bg-amber-500/20 text-amber-300"}`}>
                  {user.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pending Approval Warning */}
      {user.status === "Pending Approval" && (
        <section className="py-4">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-800">Account Pending Approval</h3>
                <p className="text-sm text-amber-700 mt-1">
                  Your account is awaiting administrator approval. You will be able to vote once an administrator approves your registration. Please check back later.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Vote, label: "Active Elections", value: active.length, color: "bg-green-600" },
              { icon: Clock, label: "Upcoming", value: upcoming.length, color: "bg-amber-500" },
              { icon: CheckCircle2, label: "Completed", value: completed.length, color: "bg-blue-600" },
              { icon: BarChart3, label: "Your Votes", value: user.hasVotedIn?.length || 0, color: "bg-maroon" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-white border border-border rounded-2xl p-5 flex items-center gap-4">
                <div className={`h-12 w-12 rounded-xl grid place-items-center text-white shrink-0 ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-charcoal/50">{label}</div>
                  <div className="serif-display text-3xl font-bold">{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Active Elections */}
          {active.length > 0 && (
            <div>
              <h2 className="serif-display text-2xl font-bold mb-4 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" /> Active Elections
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {active.map((e) => (
                  <div key={e.id} className="bg-white border border-green-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold text-lg">{e.title}</h3>
                    <p className="text-sm text-charcoal/60 mt-1">{e.description}</p>
                    <div className="mt-2 text-xs text-charcoal/50">
                      {e.positions.length} positions · Closes {new Date(e.closesAt).toLocaleString()}
                    </div>
                    <div className="mt-4 flex gap-2">
                      {hasVoted(e.id) ? (
                        <div className="flex items-center w-full justify-between">
                          <span className="flex items-center gap-1.5 text-green-700 text-sm font-semibold bg-green-50 px-3 py-1.5 rounded-md border border-green-200">
                            <CheckCircle2 className="h-4 w-4" /> Vote Submitted
                          </span>
                          <Link to="/results/$electionId" params={{ electionId: e.id }}>
                            <Button size="sm" variant="outline" className="gap-1 text-maroon border-maroon/30 hover:bg-maroon-deep/10">
                              <Eye className="h-3.5 w-3.5" /> View Results
                            </Button>
                          </Link>
                        </div>
                      ) : user.status === "Active" ? (
                        <Link to="/vote/$electionId" params={{ electionId: e.id }}>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1">
                            <Vote className="h-4 w-4" /> Cast Your Vote <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      ) : (
                        <span className="text-amber-600 text-sm">Account approval required to vote</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcoming.length > 0 && (
            <div>
              <h2 className="serif-display text-2xl font-bold mb-4 flex items-center gap-2">
                <Calendar className="h-6 w-6 text-amber-500" /> Upcoming Elections
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map((e) => (
                  <div key={e.id} className="bg-white border border-amber-200 rounded-2xl p-6">
                    <h3 className="font-semibold text-lg">{e.title}</h3>
                    <p className="text-sm text-charcoal/60 mt-1">{e.description}</p>
                    <div className="mt-2 text-xs text-charcoal/50">
                      Opens: {new Date(e.opensAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed */}
          {completed.length > 0 && (
            <div>
              <h2 className="serif-display text-2xl font-bold mb-4">Past Elections</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completed.map((e) => (
                  <div key={e.id} className="bg-white border border-border rounded-2xl p-5">
                    <h3 className="font-semibold">{e.title}</h3>
                    <p className="text-xs text-charcoal/50 mt-1">
                      Closed {new Date(e.closesAt).toLocaleDateString()}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      {hasVoted(e.id) && (
                        <span className="text-xs text-green-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Voted
                        </span>
                      )}
                      <Link to="/results/$electionId" params={{ electionId: e.id }} className="ml-auto">
                        <Button size="sm" variant="outline" className="gap-1 text-xs">
                          <BarChart3 className="h-3.5 w-3.5" /> Results
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!loading && elections.length === 0 && (
            <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center">
              <Vote className="h-12 w-12 mx-auto text-charcoal/20 mb-4" />
              <h3 className="font-semibold text-lg">No elections available</h3>
              <p className="text-sm text-charcoal/50 mt-1">Check back soon for upcoming elections.</p>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
