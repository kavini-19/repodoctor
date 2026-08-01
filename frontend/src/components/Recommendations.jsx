import { useState } from "react";
import { Copy, Check, Lightbulb } from "lucide-react";
import { copyToClipboard } from "../services/utils";

export default function Recommendations({ items = [] }) {
  const [copied, setCopied] = useState(-1);
  if (!items.length) return null;

  const handleCopy = (text, i) => {
    copyToClipboard(text);
    setCopied(i);
    setTimeout(() => setCopied(-1), 1500);
  };

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-amber-500" />
        <h3 className="font-semibold">AI Recommendations</h3>
      </div>
      <div className="space-y-2">
        {items.map((r, i) => (
          <div
            key={i}
            className="group flex items-start gap-3 p-3 rounded-lg bg-[var(--bg-soft)] hover:bg-[var(--border)] transition"
          >
            <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
              {i + 1}
            </div>
            <p className="text-sm text-[var(--text)] flex-1">{r}</p>
            <button
              onClick={() => handleCopy(r, i)}
              className="opacity-0 group-hover:opacity-100 transition text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label="Copy"
            >
              {copied === i ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
