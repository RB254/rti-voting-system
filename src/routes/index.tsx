import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, ShieldCheck, Vote, Lock, Eye, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kenya Railways Student Vote — The only vote that counts" },
      { name: "description", content: "Cast your ballot in Kenya Railways Training Institute student elections. Anonymous, transparent, secure." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <AppShell>
      {/* HERO — Deep Maroon */}
      <section className="relative bg-maroon text-white overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-28 relative">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur rounded-full px-3 py-1 text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-gold" />
              Verified by the Office of the Returning Officer
            </div>
            <h1 className="mt-6 serif-display text-5xl sm:text-7xl font-bold tracking-tight max-w-4xl">
              The only vote that counts. <span className="text-amber-gold">Securely yours.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/80 max-w-2xl">
              The official student elections platform of Kenya Railways Training Institute.
              Verify your eligibility, meet the candidates, and cast a ballot that can never be traced back to you.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/login">
                <Button size="lg" className="bg-terracotta hover:bg-amber-gold text-white text-base h-12 px-6">
                  Get started <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <a href="#how">
                <Button size="lg" variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white h-12 px-6">
                  How it works
                </Button>
              </a>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-16 grid sm:grid-cols-3 gap-4 max-w-3xl">
            {[
              { k: "12,400+", v: "Eligible students" },
              { k: "8", v: "Open positions" },
              { k: "100%", v: "Anonymous ballots" },
            ].map((s) => (
              <div key={s.v} className="bg-white/5 border border-white/10 rounded-xl p-5">
                <div className="serif-display text-3xl font-bold text-amber-gold">{s.k}</div>
                <div className="text-sm text-white/70 mt-1">{s.v}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">How voting works</div>
            <h2 className="mt-3 serif-display text-4xl sm:text-5xl font-bold">Four steps. Zero compromises.</h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Lock, title: "Verify", body: "Sign in with your RTI Student ID. We confirm eligibility against the registrar." },
              { icon: Eye, title: "Review", body: "Read each candidate's manifesto, course and pledges in a single panel." },
              { icon: Vote, title: "Vote", body: "Multi-step ballot wizard. Pick one candidate per position, no skipping." },
              { icon: CheckCircle2, title: "Confirm", body: "Final confirmation dialog. Once submitted, your ballot is anonymised on commit." },
            ].map((step, i) => (
              <div key={step.title} className="bg-white border border-border rounded-2xl p-6 hover:border-terracotta transition-colors">
                <div className="h-10 w-10 rounded-lg bg-maroon text-white grid place-items-center">
                  <step.icon className="h-5 w-5" />
                </div>
                <div className="mt-4 text-xs text-charcoal/50 font-mono">STEP {i + 1}</div>
                <div className="serif-display text-2xl font-bold mt-1">{step.title}</div>
                <p className="mt-2 text-sm text-charcoal/70">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-input-gray py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-8 md:grid-cols-2 items-center">
          <div>
            <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">Built on integrity</div>
            <h2 className="mt-3 serif-display text-4xl font-bold">Ballots and voters live in separate vaults.</h2>
            <p className="mt-4 text-charcoal/70 max-w-lg">
              Our decoupled architecture stores your eligibility in one collection and your ballot
              in another — with no foreign key between them. Even our administrators cannot reverse-engineer
              who voted for whom.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              {["Atomic transaction on every cast", "Zero PII attached to ballots", "Independent audit log"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-terracotta" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white border border-border rounded-2xl p-8">
            <Logo />
            <div className="mt-6 text-xs uppercase tracking-widest text-charcoal/50">Returning Officer's seal</div>
            <div className="mt-2 serif-display text-2xl font-bold">Election Commission, RTI</div>
            <p className="mt-3 text-sm text-charcoal/60">
              "This platform meets the standards set out in the 2024 RTI student elections charter."
            </p>
            <div className="mt-6 flex gap-2">
              <Link to="/login" className="flex-1">
                <Button className="w-full bg-maroon hover:bg-maroon-deep text-white">Sign in to vote</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
