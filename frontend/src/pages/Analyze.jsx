import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Loader2, Github, AlertCircle, Zap, Shield, Activity, Wrench,
  Sparkles, ArrowRight,
} from "lucide-react";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { isValidGithubUrl } from "../services/utils";

const EXAMPLE_REPOS = [
  { name: "facebook/react", url: "https://github.com/facebook/react", desc: "The library for web and native UIs" },
  { name: "fastapi/fastapi", url: "https://github.com/fastapi/fastapi", desc: "Modern, fast Python web framework" },
  { name: "vercel/next.js", url: "https://github.com/vercel/next.js", desc: "The React framework for the web" },
  { name: "microsoft/vscode", url: "https://github.com/microsoft/vscode", desc: "Visual Studio Code" },
];

export default function Analyze() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async (e, overrideUrl) => {
    e?.preventDefault?.();
    const target = (overrideUrl ?? url).trim();
    if (!target) {
      toast.error("Please enter a GitHub repository URL.");
      return;
    }
    if (!isValidGithubUrl(target)) {
      toast.error("Invalid URL. Use https://github.com/owner/repo format.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/analyze", { repo_url: target, save: true });
      toast.success("Analysis complete!");
      navigate(`/reports?analysis=${res.data.id}`);
    } catch (err) {
      const status = err.response?.status;
      const msg = apiError(err);
      if (status === 429) {
        toast.error("GitHub API rate limit exceeded. Add a GITHUB_TOKEN in the backend .env to raise it to 5000/hour.", null, 8000);
      } else if (status === 404) {
        toast.error("Repository not found or is private. Double-check the URL.", null, 6000);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg mb-4">
          <Github className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold">Analyze a Repository</h1>
        <p className="text-[var(--text-soft)] mt-2">
          Paste any public GitHub repository URL. RepoDoctor will fetch the data and run an AI health analysis.
        </p>
      </div>

      <form onSubmit={submit} className="card p-6">
        <label className="label">GitHub Repository URL</label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="input pl-9"
              autoFocus
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading || !url} className="btn-primary sm:w-auto">
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</>
            ) : (
              <><Search className="w-4 h-4" /> Analyze</>
            )}
          </button>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2">
          Accepts <code className="text-[var(--text-soft)]">https://github.com/owner/repo</code> or{" "}
          <code className="text-[var(--text-soft)]">owner/repo</code>
        </p>
      </form>

      {/* Loading state */}
      {loading && (
        <div className="card p-8 mt-4">
          <div className="flex items-center gap-3 mb-6">
            <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
            <div>
              <div className="font-medium">Analyzing repository…</div>
              <div className="text-sm text-[var(--text-soft)]">This usually takes 10-30 seconds.</div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Fetching repository metadata from GitHub", icon: Github },
              { label: "Retrieving README, languages, and contributors", icon: Activity },
              { label: "Analyzing folder structure and commits", icon: Wrench },
              { label: "Running AI health analysis (Gemini)", icon: Sparkles },
              { label: "Generating scores, problems, and roadmap", icon: Zap },
            ].map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-3 animate-slide-up"
                style={{ animationDelay: `${i * 400}ms` }}
              >
                <div className="w-7 h-7 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-500 flex items-center justify-center flex-shrink-0">
                  <step.icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm">{step.label}</div>
                  <div className="h-1 mt-1.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
                    <div
                      className="h-full bg-brand-500 animate-pulse-soft"
                      style={{ width: `${30 + i * 15}%`, transition: "width 0.6s" }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Examples */}
      {!loading && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-[var(--text-soft)] mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Or try one of these popular repos:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXAMPLE_REPOS.map((r) => (
              <button
                key={r.url}
                onClick={(e) => {
                  setUrl(r.url);
                  submit(e, r.url);
                }}
                className="card card-hover p-3 text-left group"
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{r.name}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">{r.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
        {[
          { icon: Shield, title: "Security Analysis", desc: "Detect missing licenses, CI, and security risks" },
          { icon: Activity, title: "Activity Tracking", desc: "Commit cadence, contributors, and momentum" },
          { icon: Wrench, title: "Maintainability", desc: "Folder structure, tests, and code organization" },
        ].map((f) => (
          <div key={f.title} className="card p-4">
            <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-500 flex items-center justify-center mb-2">
              <f.icon className="w-4 h-4" />
            </div>
            <div className="text-sm font-medium">{f.title}</div>
            <div className="text-xs text-[var(--text-soft)] mt-0.5">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
