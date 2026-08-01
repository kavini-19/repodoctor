export default function ProgressBar({ value = 0, max = 100, color, label, sublabel }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      {(label || sublabel) && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium text-[var(--text)]">{label}</span>
          <span className="text-xs text-[var(--text-muted)]">{sublabel}</span>
        </div>
      )}
      <div className="h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
        <div
          className={`h-full rounded-full ${color || "bg-brand-500"} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
