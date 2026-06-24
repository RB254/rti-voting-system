import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Vote, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useElections, type Election, type Candidate } from "@/context/ElectionContext";
import { electionService } from "@/services/electionService";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/vote/$electionId")({
  head: () => ({ meta: [{ title: "Vote — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute>
      <VotePage />
    </ProtectedRoute>
  ),
});

function VotePage() {
  const { electionId } = Route.useParams();
  const { user, markVoted } = useAuth();
  const { castBallot } = useElections();
  const navigate = useNavigate();

  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0); // 0..n-1 = positions, n = confirm, n+1 = success
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receiptRef, setReceiptRef] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const e = await electionService.getElectionById(electionId);
        setElection(e);
      } catch {
        toast.error("Election not found");
        navigate({ to: "/dashboard" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [electionId]);

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center">
          <div className="h-8 w-8 rounded-full border-4 border-maroon border-t-transparent animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!election || !user) return null;

  const alreadyVoted = user.hasVotedIn?.includes(electionId);
  const positions = election.positions;
  const totalSteps = positions.length + 1; // positions + confirmation
  const isConfirmStep = step === positions.length;
  const isSuccessStep = step === positions.length + 1;

  if (election.status !== "active") {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center">
          <div className="text-center max-w-md">
            <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
            <h1 className="serif-display text-2xl font-bold">Voting Not Available</h1>
            <p className="mt-2 text-charcoal/60">
              This election is currently <strong>{election.status}</strong>. Voting is only available while an election is active.
            </p>
            <Link to="/dashboard"><Button className="mt-6">Back to Dashboard</Button></Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const selectCandidate = (positionId: string, candidateId: string) => {
    setSelections((prev) => ({ ...prev, [positionId]: candidateId }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await castBallot({
        electionId,
        selections,
        hasVotedIn: user.hasVotedIn || [],
      });
      markVoted(electionId);
      setStep(positions.length + 1);
    } catch (err: any) {
      if (err?.response?.data?.message?.includes("already voted")) {
        markVoted(electionId);
        setStep(positions.length + 1);
      } else {
        toast.error(err?.response?.data?.message || "Failed to cast ballot. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Unified Success/Already Voted screen
  if (alreadyVoted || isSuccessStep) {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center py-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center max-w-md"
          >
            <div className="h-24 w-24 rounded-full bg-green-100 grid place-items-center mx-auto mb-6">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="serif-display text-4xl font-bold text-green-700">Vote Confirmed</h1>
            <p className="mt-3 text-charcoal/60">
              Thank you! Your ballot has been successfully cast and recorded anonymously.
            </p>
            <div className="mt-6 bg-white border border-border rounded-xl p-5 shadow-sm text-left">
              <div className="text-xs text-charcoal/50 uppercase tracking-widest font-semibold mb-2">Ballot Summary</div>
              <div className="font-medium text-maroon mb-1">{election.title}</div>
              <div className="text-sm text-charcoal/60">Status: <span className="font-medium text-green-600">Recorded Securely</span></div>
              <div className="text-sm text-charcoal/60 mt-1">Date: {new Date().toLocaleString()}</div>
            </div>
            <div className="mt-8 flex gap-3 justify-center">
              <Link to="/results/$electionId" params={{ electionId }}>
                <Button variant="outline" className="gap-1">View Results</Button>
              </Link>
              <Link to="/dashboard">
                <Button className="bg-maroon hover:bg-maroon-deep text-white">Back to Dashboard</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="bg-maroon text-white py-6">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <button onClick={() => navigate({ to: "/dashboard" })} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </button>
          <h1 className="serif-display text-2xl font-bold">{election.title}</h1>
          {/* Progress */}
          <div className="mt-4 flex items-center gap-2">
            {positions.map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`h-8 w-8 rounded-full grid place-items-center text-xs font-bold transition-colors ${
                  i < step ? "bg-green-500 text-white" : i === step ? "bg-white text-maroon" : "bg-white/20 text-white/50"
                }`}>
                  {i < step ? "✓" : i + 1}
                </div>
                {i < positions.length - 1 && (
                  <div className={`w-8 h-0.5 ${i < step ? "bg-green-500" : "bg-white/20"}`} />
                )}
              </div>
            ))}
            <div className="w-8 h-0.5 bg-white/20" />
            <div className={`h-8 w-8 rounded-full grid place-items-center text-xs font-bold ${
              isConfirmStep ? "bg-white text-maroon" : "bg-white/20 text-white/50"
            }`}>
              ✓
            </div>
          </div>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <AnimatePresence mode="wait">
            {!isConfirmStep ? (
              // Position selection
              <motion.div key={step} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.2 }}>
                <div className="mb-6">
                  <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">
                    Position {step + 1} of {positions.length}
                  </div>
                  <h2 className="serif-display text-3xl font-bold mt-1">{positions[step].title}</h2>
                  <p className="text-sm text-charcoal/60 mt-1">Select one candidate for this position.</p>
                </div>

                <div className="space-y-3">
                  {positions[step].candidates.map((c) => {
                    const isSelected = selections[positions[step].id] === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => selectCandidate(positions[step].id, c.id)}
                        className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
                          isSelected
                            ? "border-maroon bg-maroon/5 shadow-sm"
                            : "border-border bg-white hover:border-charcoal/30 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`h-12 w-12 rounded-full grid place-items-center text-sm font-bold shrink-0 ${
                            isSelected ? "bg-maroon text-white" : "bg-input-gray text-charcoal/60"
                          }`}>
                            {c.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold">{c.name}</h3>
                            <p className="text-xs text-charcoal/50">{c.course}</p>
                            <p className="text-sm text-charcoal/70 mt-1">{c.manifesto}</p>
                          </div>
                          <div className={`h-6 w-6 rounded-full border-2 grid place-items-center shrink-0 transition-colors ${
                            isSelected ? "border-maroon bg-maroon" : "border-charcoal/20"
                          }`}>
                            {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-white" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              // Confirmation
              <motion.div key="confirm" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                <h2 className="serif-display text-3xl font-bold mb-2">Review Your Ballot</h2>
                <p className="text-sm text-charcoal/60 mb-6">Please review your selections carefully. Once submitted, your vote cannot be changed.</p>

                <div className="space-y-3 mb-6">
                  {positions.map((pos) => {
                    const candidate = pos.candidates.find((c) => c.id === selections[pos.id]);
                    return (
                      <div key={pos.id} className="bg-white border border-border rounded-2xl p-5 flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-green-100 text-green-700 grid place-items-center shrink-0">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs text-charcoal/50 uppercase tracking-widest font-semibold">{pos.title}</div>
                          <div className="font-semibold">{candidate?.name || "—"}</div>
                          {candidate && <div className="text-xs text-charcoal/50">{candidate.course}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 mb-6">
                  <strong>⚠️ Warning:</strong> After submitting, your vote is final and cannot be modified. Your ballot is anonymous — it cannot be traced back to you.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="gap-1">
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>

            {isConfirmStep ? (
              <Button
                className="bg-green-600 hover:bg-green-700 text-white gap-2"
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? (
                  <><div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Submitting…</>
                ) : (
                  <><Send className="h-4 w-4" /> Submit Ballot</>
                )}
              </Button>
            ) : (
              <Button
                className="bg-maroon hover:bg-maroon-deep text-white gap-1"
                disabled={!selections[positions[step]?.id]}
                onClick={() => setStep((s) => s + 1)}
              >
                {step === positions.length - 1 ? "Review" : "Next"} <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
