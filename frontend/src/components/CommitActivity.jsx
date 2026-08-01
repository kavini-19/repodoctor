import { GitCommit } from "lucide-react";
import { timeAgo } from "../services/utils";

export default function CommitActivity({ commits = [] }) {
  if (!commits.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        No commit data available.
      </div>
    );
  }
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <GitCommit className="w-4 h-4 text-[var(--text-soft)]" />
        <span className="text-sm font-medium">Recent Commits</span>
        <span className="ml-auto badge bg-[var(--bg-soft)] text-[var(--text-soft)]">
          {commits.length} shown
        </span>
      </div>
      <div className="space-y-2.5 max-h-80 overflow-y-auto">
        {commits.map((c, i) => (
          <div key={i} className="flex items-start gap-3 text-sm">
            <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 flex-shrink-0">
              {c.sha}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[var(--text)] truncate">{c.message}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                by {c.author} · {timeAgo(c.date)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
