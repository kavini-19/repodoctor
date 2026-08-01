import { Calendar, Clock } from "lucide-react";

export default function Roadmap({ roadmap = [] }) {
  if (!roadmap.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">No roadmap available.</div>
    );
  }
  return (
    <div className="space-y-3">
      {roadmap.map((phase, i) => (
        <div
          key={i}
          className="card card-hover p-4 animate-slide-up"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-bold">
                {i + 1}
              </div>
              {i < roadmap.length - 1 && (
                <div className="w-0.5 h-full bg-[var(--border)] mt-2 min-h-[24px]" />
              )}
            </div>
            <div className="flex-1 pb-2">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h4 className="font-semibold text-[var(--text)]">{phase.title}</h4>
                  <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {phase.phase}
                    {phase.duration && (
                      <>
                        <Clock className="w-3 h-3 ml-2" />
                        {phase.duration}
                      </>
                    )}
                  </div>
                </div>
              </div>
              {phase.items?.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {phase.items.map((item, j) => (
                    <li
                      key={j}
                      className="text-sm text-[var(--text-soft)] flex items-start gap-2"
                    >
                      <span className="text-brand-500 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
