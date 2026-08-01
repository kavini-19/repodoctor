import { CheckCircle2, XCircle, Sparkles } from "lucide-react";

export default function Strengths({ strengths = [] }) {
  if (!strengths.length) return null;
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-emerald-500" />
        <span className="text-sm font-medium">Strengths</span>
      </div>
      <div className="space-y-2">
        {strengths.map((s, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span className="text-[var(--text)]">{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
