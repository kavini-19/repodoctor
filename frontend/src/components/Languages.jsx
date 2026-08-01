import { Code2 } from "lucide-react";
import { colorFromString } from "../services/utils";

const LANG_COLORS = [
  "#3b82f6", "#f97316", "#fbbf24", "#10b981", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#ef4444", "#6366f1",
];

export default function Languages({ languages = [] }) {
  if (!languages.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        No language data available.
      </div>
    );
  }

  const total = languages.reduce((s, l) => s + l.bytes, 0);
  const top = languages.slice(0, 8);

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Code2 className="w-4 h-4 text-[var(--text-soft)]" />
        <span className="text-sm font-medium">Languages</span>
      </div>

      {/* Stacked bar */}
      <div className="h-2.5 rounded-full overflow-hidden flex bg-[var(--bg-soft)] mb-3">
        {top.map((l, i) => (
          <div
            key={l.name}
            style={{
              width: `${l.percentage}%`,
              background: LANG_COLORS[i % LANG_COLORS.length],
            }}
            title={`${l.name}: ${l.percentage}%`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {top.map((l, i) => (
          <div key={l.name} className="flex items-center gap-2 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: LANG_COLORS[i % LANG_COLORS.length] }}
            />
            <span className="font-medium text-[var(--text)] truncate flex-1">{l.name}</span>
            <span className="text-[var(--text-muted)]">{l.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
