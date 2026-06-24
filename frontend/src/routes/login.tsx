import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Lock, User, ShieldCheck, ArrowRight, AlertCircle, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth, isAdminRole } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — RTI Vote Connect" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      if (isAdminRole(user.role)) {
        navigate({ to: "/admin" });
      } else {
        navigate({ to: "/dashboard" });
      }
    }
  }, [user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!studentId || !password) {
      setError("Please enter both Student ID and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const u = await login(studentId, password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);
      if (isAdminRole(u.role)) {
        navigate({ to: "/admin" });
      } else {
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      const msg =
        err.message === "Network Error" || err.code === "ERR_NETWORK" || (!err.response && err.request)
          ? "Unable to connect to the voting server. The server appears to be offline. Please check your internet connection or try again later."
          : err?.response?.data?.message || (err instanceof Error ? err.message : "Sign-in failed. Please try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* ── Left maroon panel ─────────────────────────────────────────────── */}
      <div className="bg-maroon text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* dot-grid texture */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <Link to="/" className="relative">
          <Logo variant="light" />
        </Link>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-gold" /> Encrypted &amp; Secure Session
          </div>
          <h1 className="mt-4 serif-display text-4xl sm:text-5xl font-bold leading-tight">
            Welcome back, voter.
          </h1>
          <p className="mt-3 text-white/75 max-w-md">
            Sign in with your RTI Student ID to access your personalised ballot. Your vote is
            cryptographically anonymous and can never be traced back to you.
          </p>
          <div className="mt-6 space-y-2 text-sm text-white/60">
            <p>• One person, one vote — enforced server-side</p>
            <p>• Ballots are anonymous after submission</p>
            <p>• Results available immediately after election closes</p>
          </div>
        </div>
        <div className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Kenya Railways Training Institute
        </div>
      </div>

      {/* ── Right form panel ──────────────────────────────────────────────── */}
      <div className="bg-canvas p-6 sm:p-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">
            Step B · Verification
          </div>
          <h2 className="mt-2 serif-display text-3xl font-bold">Sign in to vote</h2>
          <p className="mt-2 text-sm text-charcoal/60">Use your RTI Student ID and password.</p>

          {/* Error banner */}
          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ── Login form ───────────────────────────────────────────────── */}
          <form onSubmit={submit} className="mt-6 space-y-4">
            {/* Student ID */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">
                Student ID
              </label>
              <div className="mt-1 relative">
                <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none" />
                <Input
                  id="studentId"
                  value={studentId}
                  onChange={(e) => { setStudentId(e.target.value); setError(""); }}
                  className="pl-9 pr-4 bg-white uppercase"
                  placeholder="RTI/2024/001"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password with show/hide toggle */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">
                Password
              </label>
              <div className="mt-1 relative">
                <Lock className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className="pl-9 pr-10 bg-white"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                {/* Eye toggle button */}
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-charcoal/40 hover:text-charcoal/70 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button
              id="signin-btn"
              disabled={busy}
              type="submit"
              className="w-full h-11 bg-maroon hover:bg-maroon-deep text-white gap-2"
            >
              {busy ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Verifying…
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-charcoal/70">
            New student?{" "}
            <Link to="/signup" className="text-maroon font-semibold underline underline-offset-2">
              Register to vote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
