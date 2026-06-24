import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Lock, User, Mail, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Register — RTI Vote Connect" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    studentId: "",
    name: "",
    email: "",
    password: "",
    confirm: "",
    role: "student" as "student" | "organization user",
    gender: "Male" as "Male" | "Female" | "Other",
    organization: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.role === "organization user" && !form.organization) {
      setError("Please select an organization.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await authService.register({
        studentId: form.studentId.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        gender: form.gender,
        organization: form.role === "organization user" ? form.organization : "",
      });
      setSuccess(true);
      toast.success(res.message || "Registration successful!");
    } catch (err: any) {
      const msg =
        err.message === "Network Error" || err.code === "ERR_NETWORK" || (!err.response && err.request)
          ? "Unable to connect to the voting server. The server appears to be offline. Please check your internet connection or try again later."
          : err?.response?.data?.message || (err instanceof Error ? err.message : "Registration failed. Please try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen grid place-items-center bg-canvas px-4">
        <div className="max-w-md w-full text-center">
          <div className="h-20 w-20 rounded-full bg-green-100 grid place-items-center mx-auto">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mt-6 serif-display text-3xl font-bold">Registration Successful!</h1>
          <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm text-left">
            <p className="font-semibold mb-1">✅ Account Active — You Can Log In Now</p>
            <p>
              Your account has been created and is ready to use. Sign in with your Student ID and
              password to access the voting portal immediately.
            </p>
          </div>
          <p className="mt-4 text-sm text-charcoal/60">
            Student ID: <span className="font-mono font-semibold">{form.studentId.toUpperCase()}</span>
          </p>
          <Button
            className="mt-6 w-full bg-maroon hover:bg-maroon-deep text-white"
            onClick={() => navigate({ to: "/login" })}
          >
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="bg-maroon text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }}
        />
        <Link to="/" className="relative"><Logo variant="light" /></Link>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-gold" /> Encrypted Registration
          </div>
          <h1 className="mt-4 serif-display text-4xl sm:text-5xl font-bold leading-tight">Register to Vote.</h1>
          <p className="mt-3 text-white/75 max-w-md">
            Create your RTI Vote Connect account. Your account is activated instantly — no waiting required.
          </p>
          <div className="mt-6 space-y-2 text-sm text-white/60">
            <p>• Your Student ID must match RTI records</p>
            <p>• Use your institutional email address</p>
            <p>• Account is active immediately after registration</p>
          </div>
        </div>
        <div className="relative text-xs text-white/50">© {new Date().getFullYear()} Kenya Railways Training Institute</div>
      </div>

      <div className="bg-canvas p-6 sm:p-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-xs uppercase tracking-widest text-terracotta font-semibold">Step A · Registration</div>
          <h2 className="mt-2 serif-display text-3xl font-bold">Create your account</h2>
          <p className="mt-2 text-sm text-charcoal/60">All fields are required.</p>

          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {[
              { label: "Student ID / Username", key: "studentId" as const, icon: User, placeholder: "RTI/2024/001", type: "text" },
              { label: "Full Name", key: "name" as const, icon: User, placeholder: "John Kamau", type: "text" },
              { label: "Email Address", key: "email" as const, icon: Mail, placeholder: "john@rti.ac.ke", type: "email" },
              { label: "Password", key: "password" as const, icon: Lock, placeholder: "Min. 6 characters", type: "password" },
              { label: "Confirm Password", key: "confirm" as const, icon: Lock, placeholder: "Repeat password", type: "password" },
            ].map(({ label, key, icon: Icon, placeholder, type }) => (
              <div key={key}>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">{label}</label>
                <div className="mt-1 relative">
                  <Icon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                  <Input
                    type={type}
                    value={form[key]}
                    onChange={set(key)}
                    className={`pl-9 bg-white ${key === "studentId" ? "uppercase" : ""}`}
                    placeholder={placeholder}
                    required
                  />
                </div>
              </div>
            ))}

            {/* Gender Select */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Gender</label>
              <div className="mt-1 relative">
                <select
                  value={form.gender}
                  onChange={set("gender")}
                  className="w-full h-10 px-3 bg-white border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring text-charcoal"
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Voter Category / Role Select */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Voter Category</label>
              <div className="mt-1 relative">
                <select
                  value={form.role}
                  onChange={set("role")}
                  className="w-full h-10 px-3 bg-white border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring text-charcoal"
                  required
                >
                  <option value="student">Student (General Guild Elections)</option>
                  <option value="organization user">Organization Member (Isolated Club/Association Elections)</option>
                </select>
              </div>
            </div>

            {/* Organization Select (Conditional) */}
            {form.role === "organization user" && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Select Organization</label>
                <div className="mt-1 relative">
                  <select
                    value={form.organization}
                    onChange={set("organization")}
                    className="w-full h-10 px-3 bg-white border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring text-charcoal"
                    required
                  >
                    <option value="">-- Choose Organization --</option>
                    <option value="Alumni Association">Alumni Association</option>
                    <option value="ICT Club">ICT Club</option>
                    <option value="Drama Club">Drama Club</option>
                    <option value="Sports Club">Sports Club</option>
                    <option value="Christian Union">Christian Union</option>
                    <option value="Innovation Club">Innovation Club</option>
                    <option value="Staff Welfare">Staff Welfare</option>
                  </select>
                </div>
              </div>
            )}

            <Button disabled={busy} type="submit" className="w-full h-11 bg-maroon hover:bg-maroon-deep text-white">
              {busy ? (
                <><div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Registering…</>
              ) : (
                <>Register <ArrowRight className="h-4 w-4" /></>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-charcoal/70">
            Already have an account?{" "}
            <Link to="/login" className="text-maroon font-semibold underline underline-offset-2">Sign in here</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
