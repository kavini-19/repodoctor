import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Stethoscope, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { apiError } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.username}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg)]">
      {/* Left panel - hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden gradient-bg text-white p-12 flex-col justify-between">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-pink-300 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Stethoscope className="w-7 h-7" />
            </div>
            <div>
              <div className="text-2xl font-bold">RepoDoctor AI</div>
              <div className="text-sm text-white/80">GitHub Repository Health Analyzer</div>
            </div>
          </div>
        </div>
        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Diagnose your codebase.<br />Prescribe improvements.
          </h1>
          <p className="text-white/80 text-lg">
            Paste any GitHub URL and get an instant AI-powered health report with scores,
            problems, solutions, and a roadmap to production-readiness.
          </p>
          <div className="mt-8 space-y-2 text-white/90 text-sm">
            {[
              "AI-generated health scores across 4 dimensions",
              "Top 5 problems with practical AI solutions",
              "Improvement roadmap with time estimates",
              "Chat with AI about your repository",
            ].map((f) => (
              <div key={f} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                {f}
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/60">
          © 2024 RepoDoctor AI · Built with FastAPI, React, and Google Gemini
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div className="text-xl font-bold">RepoDoctor AI</div>
          </div>

          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="text-sm text-[var(--text-soft)] mt-1">
            Sign in to analyze repositories and view your history.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-9"
                  placeholder="you@example.com"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-9 pr-9"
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
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
              ) : (
                <>Sign in <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-sm text-center text-[var(--text-soft)] mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-brand-500 hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
