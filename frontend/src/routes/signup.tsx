import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Lock, User, Mail, ShieldCheck, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Kenya Railways Student Vote" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authService.register({ studentId, name, email, password, role: "student" });
      toast.success("Registration successful. Awaiting admin approval.");
      navigate({ to: "/login" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-up failed");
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
            <ShieldCheck className="h-3.5 w-3.5 text-amber-gold" /> Encrypted registration
          </div>
          <h1 className="mt-4 serif-display text-4xl sm:text-5xl font-bold leading-tight">
            Register to Vote.
          </h1>
          <p className="mt-3 text-white/75 max-w-md">
            Create an account to participate in RTI elections. Your account will be reviewed by an administrator before activation.
          </p>
        </div>
        <div className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Kenya Railways Training Institute
        </div>
      </div>

      {/* Right form */}
      <div className="bg-canvas p-6 sm:p-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">Step A · Registration</div>
          <h2 className="mt-2 serif-display text-3xl font-bold">Create your account</h2>
          <p className="mt-2 text-sm text-charcoal/60">Fill in your details below.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Student ID</label>
              <div className="mt-1 relative">
                <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input value={studentId} onChange={(e) => setStudentId(e.target.value)} className="pl-9 bg-white" placeholder="RTI/2024/001" required />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Full Name</label>
              <div className="mt-1 relative">
                <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input value={name} onChange={(e) => setName(e.target.value)} className="pl-9 bg-white" placeholder="John Doe" required />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Email Address</label>
              <div className="mt-1 relative">
                <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9 bg-white" placeholder="john@example.com" required />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Password</label>
              <div className="mt-1 relative">
                <Lock className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 bg-white" required minLength={6} />
              </div>
            </div>
            <Button disabled={busy} type="submit" className="w-full h-11 bg-terracotta hover:bg-amber-gold text-white">
              {busy ? "Registering…" : <>Sign up <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-charcoal/70">
            Already have an account? <Link to="/login" className="text-maroon font-semibold underline underline-offset-2">Sign in here</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
