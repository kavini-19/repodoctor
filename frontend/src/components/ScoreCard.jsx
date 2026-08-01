import { scoreBarColor, scoreColor, scoreLabel } from "../services/utils";

export default function ScoreCard({ label, score, reason, icon: Icon }) {
  const safe = Math.max(0, Math.min(100, score || 0));
  return (
    <div className="card card-hover p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-[var(--text-soft)]" />}
          <span className="text-sm font-medium text-[var(--text-soft)]">{label}</span>
        </div>
        <span className={`text-2xl font-bold ${scoreColor(safe)}`}>{safe}</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
        <div
          className={`h-full rounded-full ${scoreBarColor(safe)} transition-all duration-1000 ease-out`}
          style={{ width: `${safe}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="text-xs text-[var(--text-muted)]">{reason || scoreLabel(safe)}</span>
        <span className={`text-xs font-medium ${scoreColor(safe)}`}>{scoreLabel(safe)}</span>
      </div>
    </div>
  );
}
