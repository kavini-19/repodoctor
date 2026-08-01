import { Cpu } from "lucide-react";

export default function TechStack({ technologies = [] }) {
  if (!technologies.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        No technologies detected.
      </div>
    );
  }
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Cpu className="w-4 h-4 text-[var(--text-soft)]" />
        <span className="text-sm font-medium">Technology Stack</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {technologies.map((t, i) => (
          <span
            key={i}
            className="badge bg-gradient-to-r from-brand-50 to-purple-50 dark:from-brand-900/30 dark:to-purple-900/30 text-brand-700 dark:text-brand-300 border border-brand-100 dark:border-brand-900/50"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
