import { AlertTriangle, ArrowUp, Minus, ArrowDown, Clock } from "lucide-react";

const PRIORITY_STYLES = {
  High: {
    badge: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
    icon: ArrowUp,
    border: "border-l-red-500",
  },
  Medium: {
    badge: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
    icon: Minus,
    border: "border-l-amber-500",
  },
  Low: {
    badge: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
    icon: ArrowDown,
    border: "border-l-blue-500",
  },
};

function ProblemCard({ problem, index }) {
  const style = PRIORITY_STYLES[problem.priority] || PRIORITY_STYLES.Medium;
  const Icon = style.icon;
  return (
    <div className={`card border-l-4 ${style.border} p-4 animate-slide-up`} style={{ animationDelay: `${index * 80}ms` }}>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <h4 className="font-semibold text-[var(--text)]">{problem.title}</h4>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className={`badge ${style.badge}`}>
                <Icon className="w-3 h-3" />
                {problem.priority}
              </span>
              {problem.estimated_time && (
                <span className="badge bg-[var(--bg-soft)] text-[var(--text-soft)]">
                  <Clock className="w-3 h-3" />
                  {problem.estimated_time}
                </span>
              )}
            </div>
          </div>

          {problem.description && (
            <p className="text-sm text-[var(--text-soft)] mt-1.5">{problem.description}</p>
          )}

          {problem.why_it_matters && (
            <div className="mt-3 text-xs">
              <span className="font-medium text-[var(--text)]">Why it matters: </span>
              <span className="text-[var(--text-soft)]">{problem.why_it_matters}</span>
            </div>
          )}

          {problem.solution && (
            <div className="mt-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/40">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                AI Solution
              </div>
              <p className="text-sm text-[var(--text)]">{problem.solution}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Problems({ problems = [] }) {
  if (!problems.length) {
    return (
      <div className="card p-6 text-center">
        <p className="text-sm text-[var(--text-muted)]">No major problems detected. 🎉</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {problems.map((p, i) => (
        <ProblemCard key={i} problem={p} index={i} />
      ))}
    </div>
  );
}
