import { Check, X } from "lucide-react";

export default function Checklist({ items = [], onToggle }) {
  if (!items.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">No checklist available.</div>
    );
  }
  const doneCount = items.filter((i) => i.is_done).length;
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium">Best Practices Checklist</span>
        <span className="badge bg-[var(--bg-soft)] text-[var(--text-soft)]">
          {doneCount}/{items.length} done
        </span>
      </div>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => onToggle?.(item, i)}
            className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition ${
              item.is_done
                ? "bg-emerald-50 dark:bg-emerald-900/20"
                : "hover:bg-[var(--bg-soft)]"
            }`}
          >
            <div
              className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${
                item.is_done
                  ? "bg-emerald-500 text-white"
                  : "border-2 border-[var(--border)] text-transparent"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
            </div>
            <span
              className={`text-sm flex-1 ${
                item.is_done
                  ? "text-[var(--text-soft)] line-through"
                  : "text-[var(--text)]"
              }`}
            >
              {item.item}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
