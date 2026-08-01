import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, BookOpen, Shield, Wrench, FileText, Search, Sparkles,
  ArrowRight, TrendingUp, Zap, Loader2,
} from "lucide-react";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import HealthGauge from "../components/HealthGauge";
import ScoreCard from "../components/ScoreCard";
import LoadingScreen from "../components/LoadingScreen";
import { timeAgo } from "../services/utils";

export default function Dashboard() {
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyses, setAnalyses] = useState([]);
  const navigate = useNavigate();
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      const res = await api.get("/api/history?limit=5");
      setAnalyses(res.data.items || []);
      if (res.data.items?.length > 0) {
        const id = res.data.items[0].id;
        const detail = await api.get(`/api/analyses/${id}`);
        setRecent(detail.data);
      }
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingScreen label="Loading dashboard…" />;

  if (!recent) {
    return (
      <div className="animate-fade-in">
        <HeroSection onAnalyze={() => navigate("/analyze")} />
        <EmptyState onAnalyze={() => navigate("/analyze")} />
      </div>
    );
  }

  const { repository, analysis } = recent;
  const scores = analysis.scores || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-[var(--text-soft)] mt-0.5">
            Latest analysis: <span className="font-medium text-[var(--text)]">{repository.full_name}</span>
            <span className="text-[var(--text-muted)] ml-2">· {timeAgo(recent.id && analyses[0]?.created_at)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate("/analyze")} className="btn-primary">
            <Search className="w-4 h-4" /> Analyze New Repo
          </button>
          {recent.id && (
            <button onClick={() => navigate(`/chat?analysis=${recent.id}`)} className="btn-secondary">
              <Sparkles className="w-4 h-4" /> Ask AI
            </button>
          )}
        </div>
      </div>

      {/* Top: Score + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-6 flex flex-col items-center justify-center">
          <h3 className="text-sm font-medium text-[var(--text-soft)] mb-2">Overall Health Score</h3>
          <HealthGauge score={scores.overall || 0} size={200} />
          {recent.is_demo && (
            <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 mt-2">
              Demo Mode
            </span>
          )}
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-medium text-[var(--text-soft)] mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" /> AI Summary
          </h3>
          <p className="text-[var(--text)] leading-relaxed">{analysis.summary}</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <ScoreCard label="Documentation" score={scores.documentation} reason={analysis.score_reasons?.documentation} icon={BookOpen} />
            <ScoreCard label="Maintainability" score={scores.maintainability} reason={analysis.score_reasons?.maintainability} icon={Wrench} />
            <ScoreCard label="Security" score={scores.security} reason={analysis.score_reasons?.security} icon={Shield} />
            <ScoreCard label="Repository Activity" score={scores.activity} reason={analysis.score_reasons?.activity} icon={Activity} />
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickStat icon={TrendingUp} label="Stars" value={repository.stars} color="text-amber-500" />
        <QuickStat icon={Activity} label="Open Issues" value={repository.open_issues} color="text-orange-500" />
        <QuickStat icon={Wrench} label="Contributors" value={repository.contributors_count} color="text-emerald-500" />
        <QuickStat icon={Zap} label="Recent Commits" value={repository.commits_count} color="text-brand-500" />
      </div>

      {/* Problems preview */}
      {analysis.problems?.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Top Problems
            </h3>
            {recent.id && (
              <button
                onClick={() => navigate(`/reports?analysis=${recent.id}`)}
                className="btn-ghost text-xs"
              >
                Full report <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="space-y-2">
            {analysis.problems.slice(0, 3).map((p, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-[var(--bg-soft)]">
                <span className={`badge ${
                  p.priority === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300" :
                  p.priority === "Medium" ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300" :
                  "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                }`}>
                  {p.priority}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-[var(--text)]">{p.title}</div>
                  <div className="text-xs text-[var(--text-soft)] mt-0.5">{p.solution}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent analyses */}
      {analyses.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Recent Analyses</h3>
            <button onClick={() => navigate("/history")} className="btn-ghost text-xs">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-1.5">
            {analyses.map((a) => (
              <button
                key={a.id}
                onClick={() => navigate(`/reports?analysis=${a.id}`)}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--bg-soft)] text-left transition"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                  a.health_score >= 80 ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300" :
                  a.health_score >= 60 ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300" :
                  a.health_score >= 40 ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300" :
                  "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300"
                }`}>
                  {a.health_score}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{a.repo_full_name}</div>
                  <div className="text-xs text-[var(--text-muted)]">{timeAgo(a.created_at)}</div>
                </div>
                {a.is_demo && (
                  <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs">
                    Demo
                  </span>
                )}
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function QuickStat({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg bg-[var(--bg-soft)] flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xl font-bold">{value ?? 0}</div>
        <div className="text-xs text-[var(--text-muted)]">{label}</div>
      </div>
    </div>
  );
}

function HeroSection({ onAnalyze }) {
  return (
    <div className="card overflow-hidden relative">
      <div className="absolute inset-0 gradient-bg opacity-10" />
      <div className="relative p-8 sm:p-12">
        <div className="badge bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 mb-3">
          <Sparkles className="w-3 h-3" /> Welcome to RepoDoctor AI
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-3">
          Diagnose your codebase. <span className="gradient-text">Prescribe improvements.</span>
        </h1>
        <p className="text-[var(--text-soft)] text-lg max-w-2xl">
          Paste any public GitHub repository URL and get an instant AI-powered health report
          with scores, problems, solutions, and an actionable roadmap.
        </p>
        <button onClick={onAnalyze} className="btn-primary mt-6">
          <Search className="w-4 h-4" /> Analyze a Repository
        </button>
      </div>
    </div>
  );
}

function EmptyState({ onAnalyze }) {
  return (
    <div className="card p-10 text-center mt-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mx-auto mb-4">
        <Search className="w-8 h-8 text-brand-500" />
      </div>
      <h3 className="text-lg font-semibold mb-1">No analyses yet</h3>
      <p className="text-sm text-[var(--text-soft)] max-w-md mx-auto">
        Run your first repository health check to see scores, problems, and AI recommendations here.
      </p>
      <button onClick={onAnalyze} className="btn-primary mt-4">
        <Search className="w-4 h-4" /> Analyze a Repository
      </button>
    </div>
  );
}
