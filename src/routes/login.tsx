import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Lock, User, ShieldCheck, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Kenya Railways Student Vote" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { user, login, loginAsAdmin } = useAuth();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState("RTI/2024/001");
  const [password, setPassword] = useState("vote2026");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: user.role === "admin" ? "/admin" : "/dashboard" });
  }, [user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(studentId, password);
      toast.success(`Welcome, ${u.name}`);
      navigate({ to: u.role === "admin" ? "/admin" : "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed");
    } finally { setBusy(false); }
  };

  const devAdmin = async () => {
    setBusy(true);
    try {
      await loginAsAdmin();
      toast.success("Signed in as admin");
      navigate({ to: "/admin" });
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left maroon panel */}
      <div className="bg-maroon text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <Link to="/" className="relative"><Logo variant="light" /></Link>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-gold" /> Encrypted session
          </div>
          <h1 className="mt-4 serif-display text-4xl sm:text-5xl font-bold leading-tight">
            Welcome back, voter.
          </h1>
          <p className="mt-3 text-white/75 max-w-md">
            Sign in with your Student ID to access your personalised ballot.
            Your vote is never tied to your identity.
          </p>
        </div>
        <div className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Kenya Railways Training Institute
        </div>
      </div>

      {/* Right form */}
      <div className="bg-canvas p-6 sm:p-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">Step B · Verification</div>
          <h2 className="mt-2 serif-display text-3xl font-bold">Sign in to your ballot</h2>
          <p className="mt-2 text-sm text-charcoal/60">Use your RTI Student ID and password.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Student ID</label>
              <div className="mt-1 relative">
                <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input value={studentId} onChange={(e) => setStudentId(e.target.value)} className="pl-9 bg-white" placeholder="RTI/2024/001" required />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Password</label>
              <div className="mt-1 relative">
                <Lock className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 bg-white" required />
              </div>
            </div>
            <Button disabled={busy} type="submit" className="w-full h-11 bg-terracotta hover:bg-amber-gold text-white">
              {busy ? "Verifying…" : <>Sign in <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <div className="mt-6 p-4 rounded-lg bg-input-gray border border-border text-xs text-charcoal/70">
            <div className="font-semibold mb-1">Demo credentials</div>
            <div>Student: <code className="font-mono">RTI/2024/001</code> / <code className="font-mono">vote2026</code></div>
            <button onClick={devAdmin} className="mt-2 text-maroon font-semibold underline underline-offset-2">
              Or sign in as admin →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
