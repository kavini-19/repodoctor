import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope, Mail, Lock, User, Eye, EyeOff, Loader2, ArrowRight,
  Check, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { apiError } from "../services/api";
import { passwordChecks } from "../services/utils";

export default function Register() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "", username: "", full_name: "", password: "",
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const checks = useMemo(() => passwordChecks(form.password), [form.password]);
  const allValid = checks.length && checks.upper && checks.lower && checks.digit && checks.special;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!allValid) {
      toast.error("Please fix the password requirements.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", form);
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome to RepoDoctor, ${res.data.user.username}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg)]">
      {/* Left panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 order-2 lg:order-1">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div className="text-xl font-bold">RepoDoctor AI</div>
          </div>

          <h2 className="text-2xl font-bold">Create your account</h2>
          <p className="text-sm text-[var(--text-soft)] mt-1">
            Start analyzing GitHub repositories in minutes.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={set("email")}
                  className="input pl-9"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.username}
                    onChange={set("username")}
                    className="input pl-9"
                    placeholder="johndoe"
                  />
                </div>
              </div>
              <div>
                <label className="label">Full Name (optional)</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={set("full_name")}
                  className="input"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={set("password")}
                  className={`input pl-9 pr-9 ${form.password && !allValid ? "border-red-300" : ""}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Strength meter */}
              {form.password && (
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs animate-fade-in">
                  {[
                    { label: "8+ characters", ok: checks.length },
                    { label: "Uppercase letter", ok: checks.upper },
                    { label: "Lowercase letter", ok: checks.lower },
                    { label: "Number", ok: checks.digit },
                    { label: "Special character", ok: checks.special },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className={`flex items-center gap-1.5 ${
                        c.ok ? "text-emerald-500" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {c.ok ? (
                        <Check className="w-3 h-3 flex-shrink-0" />
                      ) : (
                        <X className="w-3 h-3 flex-shrink-0" />
                      )}
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading || !allValid} className="btn-primary w-full">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Creating account…</>
              ) : (
                <>Create account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-sm text-center text-[var(--text-soft)] mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-500 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right panel - hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden gradient-bg text-white p-12 flex-col justify-between order-1 lg:order-2">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 -left-20 w-80 h-80 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-cyan-300 blur-3xl" />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Stethoscope className="w-7 h-7" />
          </div>
          <div>
            <div className="text-2xl font-bold">RepoDoctor AI</div>
            <div className="text-sm text-white/80">GitHub Repository Health Analyzer</div>
          </div>
        </div>
        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Join thousands of developers<br />shipping healthier code.
          </h1>
          <p className="text-white/80 text-lg">
            Get a complete AI health check on any public GitHub repository —
            scores, problems, solutions, and an actionable roadmap.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { label: "Health Score", value: "0–100" },
              { label: "Sub-scores", value: "4 dimensions" },
              { label: "Problems", value: "Top 5 + fixes" },
              { label: "Roadmap", value: "4 phases" },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/20">
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-white/80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/60">
          © 2024 RepoDoctor AI · Your password is bcrypt-hashed and never stored in plaintext.
        </div>
      </div>
    </div>
  );
}
