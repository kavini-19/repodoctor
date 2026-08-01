import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FileText, Loader2, Download, ArrowRight, Search, AlertCircle,
} from "lucide-react";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import HealthGauge from "../components/HealthGauge";
import ScoreCard from "../components/ScoreCard";
import RepoOverview from "../components/RepoOverview";
import TechStack from "../components/TechStack";
import Strengths from "../components/Strengths";
import Problems from "../components/Problems";
import Roadmap from "../components/Roadmap";
import Checklist from "../components/Checklist";
import Recommendations from "../components/Recommendations";
import Contributors from "../components/Contributors";
import Languages from "../components/Languages";
import CommitActivity from "../components/CommitActivity";
import FolderStructure from "../components/FolderStructure";
import {
  BookOpen, Shield, Wrench, Activity,
} from "lucide-react";

export default function Reports() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [analyses, setAnalyses] = useState([]);
  const [selectedId, setSelectedId] = useState(params.get("analysis") || "");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [checklistItems, setChecklistItems] = useState([]);

  // Load history list
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/history?limit=100");
        setAnalyses(res.data.items || []);
        const initialId = params.get("analysis") || res.data.items?.[0]?.id;
        if (initialId) setSelectedId(initialId);
      } catch (e) {
        toast.error(apiError(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  // Load report
  const loadReport = useCallback(async () => {
    if (!selectedId) {
      setReport(null);
      return;
    }
    setLoading(true);
    try {
      const [reportRes, practicesRes] = await Promise.all([
        api.get(`/api/analyses/${selectedId}`),
        api.get(`/api/practices/${selectedId}`).catch(() => ({ data: { items: [] } })),
      ]);
      setReport(reportRes.data);
      setChecklistItems(practicesRes.data.items || []);
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [selectedId, toast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  // Update URL when selection changes
  useEffect(() => {
    if (selectedId) {
      navigate(`/reports?analysis=${selectedId}`, { replace: true });
    }
  }, [selectedId, navigate]);

  const handleDownload = async () => {
    if (!selectedId) return;
    setDownloading(true);
    try {
      const res = await api.post(`/api/report/${selectedId}`, null, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `repodoctor_${report?.repository?.owner}_${report?.repository?.name}.pdf`.replace(/\//g, "_");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("PDF report downloaded.");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setDownloading(false);
    }
  };

  const handleToggleChecklist = async (item, index) => {
    const newItems = checklistItems.map((it, i) =>
      i === index ? { ...it, is_done: !it.is_done } : it
    );
    setChecklistItems(newItems);
    try {
      await api.post(
        `/api/practices/${selectedId}?item_text=${encodeURIComponent(item.item)}`,
        { is_done: newItems[index].is_done }
      );
    } catch (e) {
      // revert
      setChecklistItems(checklistItems);
      toast.error(apiError(e));
    }
  };

  if (loading && !report) {
    return (
      <div className="card p-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <div className="card p-10 text-center animate-fade-in">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mx-auto mb-3">
          <FileText className="w-7 h-7 text-brand-500" />
        </div>
        <h3 className="font-semibold mb-1">No reports yet</h3>
        <p className="text-sm text-[var(--text-soft)] max-w-md mx-auto">
          Run a repository analysis to generate a detailed health report.
        </p>
        <button onClick={() => navigate("/analyze")} className="btn-primary mt-4">
          <Search className="w-4 h-4" /> Analyze a Repository
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { repository, analysis } = report;
  const scores = analysis.scores || {};

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6" /> Analysis Report
          </h1>
          <p className="text-sm text-[var(--text-soft)] mt-0.5">
            Full AI health report for{" "}
            <a
              href={repository.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-500 hover:underline"
            >
              {repository.full_name}
            </a>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="input max-w-xs"
          >
            {analyses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.repo_full_name} ({a.health_score})
              </option>
            ))}
          </select>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn-primary"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            PDF
          </button>
        </div>
      </div>

      {report.is_demo && (
        <div className="card p-3 flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-900/50">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-medium text-amber-700 dark:text-amber-300">Demo Mode</div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
              No GEMINI_API_KEY configured. This analysis was generated using heuristic rules.
              Add a Gemini API key to the backend <code>.env</code> for full AI-powered analysis.
            </p>
          </div>
        </div>
      )}

      {/* Top: Gauge + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-6 flex flex-col items-center justify-center">
          <h3 className="text-sm font-medium text-[var(--text-soft)] mb-2">Overall Health</h3>
          <HealthGauge score={scores.overall || 0} size={200} />
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-medium text-[var(--text-soft)] mb-2">AI Summary</h3>
          <p className="text-[var(--text)] leading-relaxed">{analysis.summary}</p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ScoreCard label="Documentation" score={scores.documentation} reason={analysis.score_reasons?.documentation} icon={BookOpen} />
            <ScoreCard label="Maintainability" score={scores.maintainability} reason={analysis.score_reasons?.maintainability} icon={Wrench} />
            <ScoreCard label="Security" score={scores.security} reason={analysis.score_reasons?.security} icon={Shield} />
            <ScoreCard label="Activity" score={scores.activity} reason={analysis.score_reasons?.activity} icon={Activity} />
          </div>
        </div>
      </div>

      {/* Repo Overview */}
      <RepoOverview repo={repository} />

      {/* Tech Stack + Strengths */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TechStack technologies={analysis.technologies} />
        <Strengths strengths={analysis.strengths} />
      </div>

      {/* Languages + Contributors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Languages languages={repository.languages} />
        <Contributors contributors={repository.contributors} />
      </div>

      {/* Commit Activity + Folder Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CommitActivity commits={repository.commits} />
        <FolderStructure tree={repository.folder_structure} truncated={repository.tree_truncated} />
      </div>

      {/* Problems */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-red-500" />
          Top Problems & AI Solutions
        </h2>
        <Problems problems={analysis.problems} />
      </section>

      {/* Checklist + Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-emerald-500" />
            Best Practices Checklist
          </h2>
          <Checklist items={checklistItems} onToggle={handleToggleChecklist} />
        </section>
        <section>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-brand-500" />
            Improvement Roadmap
          </h2>
          <Roadmap roadmap={analysis.roadmap} />
        </section>
      </div>

      {/* Recommendations */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-amber-500" />
          AI Recommendations
        </h2>
        <Recommendations items={analysis.recommendations} />
      </section>

      {/* Actions */}
      <div className="card p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-[var(--text-soft)]">
          Need to dig deeper into this repository?
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/chat?analysis=${selectedId}`)}
            className="btn-secondary"
          >
            <ArrowRight className="w-4 h-4" /> Chat with AI about this repo
          </button>
          <button onClick={handleDownload} disabled={downloading} className="btn-primary">
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
