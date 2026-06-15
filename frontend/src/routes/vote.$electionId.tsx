import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useElections } from "@/context/ElectionContext";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/vote/$electionId")({
  head: () => ({ meta: [{ title: "Cast your ballot — Kenya Railways" }] }),
  component: () => <ProtectedRoute><BallotWizard /></ProtectedRoute>,
});

function BallotWizard() {
  const { electionId } = Route.useParams();
  const { user, markVoted } = useAuth();
  const { elections, castBallot } = useElections();
  const navigate = useNavigate();
  const election = elections.find((e) => e.id === electionId);

  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!election) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="serif-display text-3xl font-bold">Election not found.</h1>
          <Link to="/dashboard"><Button className="mt-6 bg-maroon hover:bg-maroon-deep text-white">Back to dashboard</Button></Link>
        </div>
      </AppShell>
    );
  }

  if (user?.hasVotedIn.includes(election.id)) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <CheckCircle2 className="h-12 w-12 text-terracotta mx-auto" />
          <h1 className="serif-display text-3xl font-bold mt-4">Your ballot is already in the box.</h1>
          <p className="mt-2 text-charcoal/60">You voted in this election. Ballots are final and anonymous.</p>
          <Link to="/dashboard"><Button className="mt-6 bg-maroon hover:bg-maroon-deep text-white">Back to dashboard</Button></Link>
        </div>
      </AppShell>
    );
  }

  const positions = election.positions;
  const isReview = step === positions.length;
  const total = positions.length + 1;
  const currentPosition = positions[step];

  const select = (positionId: string, candidateId: string) =>
    setSelections((s) => ({ ...s, [positionId]: candidateId }));

  const next = () => {
    if (!isReview && !selections[currentPosition.id]) {
      toast.error("Please select a candidate to continue.");
      return;
    }
    setStep((s) => Math.min(s + 1, positions.length));
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      await castBallot({ electionId: election.id, selections, hasVotedIn: user!.hasVotedIn });
      markVoted(election.id);
      setDone(true);
      setConfirmOpen(false);
      toast.success("Ballot recorded. Thank you for voting.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally { setSubmitting(false); }
  };

  if (done) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <CheckCircle2 className="h-16 w-16 text-terracotta mx-auto" />
          </motion.div>
          <h1 className="serif-display text-4xl font-bold mt-6">Ballot cast.</h1>
          <p className="mt-3 text-charcoal/70 max-w-md mx-auto">
            Your ballot was anonymised and committed to the vote ledger. No record links it back to you.
          </p>
          <Link to="/dashboard"><Button className="mt-8 bg-terracotta hover:bg-amber-gold text-white">Back to dashboard</Button></Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="bg-maroon text-white py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Step D · Ballot wizard</div>
          <h1 className="mt-2 serif-display text-3xl sm:text-4xl font-bold">{election.title}</h1>
          <div className="mt-6 flex items-center gap-2">
            {positions.map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded ${i < step ? "bg-amber-gold" : i === step ? "bg-white" : "bg-white/20"}`} />
            ))}
            <div className={`h-1.5 flex-1 rounded ${isReview ? "bg-white" : "bg-white/20"}`} />
          </div>
          <div className="mt-3 text-xs text-white/70">Step {step + 1} of {total}</div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <AnimatePresence mode="wait">
            {!isReview ? (
              <motion.div key={currentPosition.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="serif-display text-3xl font-bold">{currentPosition.title}</h2>
                <p className="mt-2 text-charcoal/60">Select one candidate.</p>
                <div className="mt-6 grid gap-3">
                  {currentPosition.candidates.map((c) => {
                    const selected = selections[currentPosition.id] === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => select(currentPosition.id, c.id)}
                        className={`text-left rounded-2xl border-2 p-5 bg-white transition-all ${
                          selected ? "border-terracotta shadow-md" : "border-border hover:border-maroon/40"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`h-12 w-12 rounded-full grid place-items-center font-bold shrink-0 ${
                            selected ? "bg-terracotta text-white" : "bg-input-gray text-charcoal/60"
                          }`}>
                            {c.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-lg">{c.name}</h3>
                              {selected && <CheckCircle2 className="h-5 w-5 text-terracotta" />}
                            </div>
                            <div className="text-xs text-charcoal/50">{c.course}</div>
                            <p className="mt-2 text-sm text-charcoal/70">{c.manifesto}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="serif-display text-3xl font-bold">Review your choices</h2>
                <p className="mt-2 text-charcoal/60">Confirm before final submission. Ballots are anonymous and irreversible.</p>
                <div className="mt-6 bg-white border border-border rounded-2xl divide-y divide-border">
                  {positions.map((p) => {
                    const candidate = p.candidates.find((c) => c.id === selections[p.id]);
                    return (
                      <div key={p.id} className="p-5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-xs uppercase tracking-widest text-charcoal/50">{p.title}</div>
                          <div className="font-semibold mt-0.5">{candidate?.name ?? "—"}</div>
                        </div>
                        <button onClick={() => setStep(positions.indexOf(p))} className="text-xs text-maroon font-semibold underline underline-offset-2">
                          Change
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 flex items-start gap-3 rounded-xl bg-amber-gold/10 border border-amber-gold/30 p-4 text-sm">
                  <ShieldCheck className="h-5 w-5 text-amber-gold shrink-0 mt-0.5" />
                  <p className="text-charcoal/80">
                    Once submitted, your ballot is stored without any reference to your Student ID.
                    You cannot vote again in this election.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => step === 0 ? navigate({ to: "/dashboard" }) : setStep((s) => s - 1)}
            >
              <ArrowLeft className="h-4 w-4" /> {step === 0 ? "Cancel" : "Back"}
            </Button>
            {!isReview ? (
              <Button onClick={next} className="bg-maroon hover:bg-maroon-deep text-white">
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={() => setConfirmOpen(true)} className="bg-terracotta hover:bg-amber-gold text-white">
                Submit vote <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="serif-display text-2xl">Submit your final ballot?</DialogTitle>
            <DialogDescription>
              Ballots are final, anonymous, and cannot be modified after submission.
              Your Student ID is recorded as "voted" — your choices are not.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={submitting}>Review again</Button>
            <Button onClick={submit} disabled={submitting} className="bg-terracotta hover:bg-amber-gold text-white">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Committing…</> : "Confirm & submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
