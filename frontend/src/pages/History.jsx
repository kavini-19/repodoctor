import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Trash2, RefreshCw, History as HistoryIcon, Loader2,
  ArrowRight, Calendar, AlertCircle,
} from "lucide-react";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { timeAgo } from "../services/utils";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/history", {
        params: { q: debouncedQuery || undefined, limit: 50 },
      });
      setItems(res.data.items || []);
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, toast]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this analysis? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await api.delete(`/api/history/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Analysis deleted.");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setDeleting(null);
    }
  };

  const handleReanalyze = (item) => {
    navigate(`/reports?analysis=${item.id}`);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HistoryIcon className="w-6 h-6" /> Analysis History
          </h1>
          <p className="text-sm text-[var(--text-soft)] mt-0.5">
            Browse, search, and re-open your previous repository analyses.
          </p>
        </div>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by repository name, owner, or description…"
            className="input pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="card p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--bg-soft)] flex items-center justify-center mx-auto mb-3">
            <HistoryIcon className="w-7 h-7 text-[var(--text-muted)]" />
          </div>
          <h3 className="font-semibold mb-1">
            {debouncedQuery ? "No matches found" : "No analyses yet"}
          </h3>
          <p className="text-sm text-[var(--text-soft)] max-w-md mx-auto">
            {debouncedQuery
              ? `Try a different search term.`
              : `Run your first analysis to see it listed here.`}
          </p>
          <button
            onClick={() => navigate("/analyze")}
            className="btn-primary mt-4"
          >
            <Search className="w-4 h-4" /> Analyze a Repository
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item) => (
            <div key={item.id} className="card card-hover p-4 group">
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold flex-shrink-0 ${
                  item.health_score >= 80 ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300" :
                  item.health_score >= 60 ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300" :
                  item.health_score >= 40 ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300" :
                  "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300"
                }`}>
                  {item.health_score}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{item.repo_full_name}</h3>
                    {item.is_demo && (
                      <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs">
                        Demo
                      </span>
                    )}
                  </div>
                  {item.repo_description && (
                    <p className="text-xs text-[var(--text-soft)] mt-0.5 line-clamp-2">
                      {item.repo_description}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {timeAgo(item.created_at)}
                    </span>
                    <span>·</span>
                    <span>Score: {item.health_score}/100</span>
                  </div>
                </div>
              </div>
              {item.summary && (
                <p className="text-xs text-[var(--text-soft)] mt-3 line-clamp-2 italic">
                  "{item.summary}"
                </p>
              )}
              <div className="flex items-center gap-1.5 mt-3 pt-3 border-t">
                <button
                  onClick={() => handleReanalyze(item)}
                  className="btn-secondary text-xs flex-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> View Report
                </button>
                <button
                  onClick={() => navigate(`/chat?analysis=${item.id}`)}
                  className="btn-ghost text-xs"
                  title="Chat about this repo"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deleting === item.id}
                  className="btn-ghost text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                  title="Delete"
                >
                  {deleting === item.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
