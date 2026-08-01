import { Users } from "lucide-react";
import { colorFromString } from "../services/utils";

export default function Contributors({ contributors = [] }) {
  if (!contributors.length) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        No contributor data available.
      </div>
    );
  }
  const max = contributors[0]?.contributions || 1;
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-[var(--text-soft)]" />
        <span className="text-sm font-medium">Top Contributors</span>
      </div>
      <div className="space-y-2.5">
        {contributors.slice(0, 8).map((c, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-muted)] w-4">{i + 1}</span>
            {c.avatar ? (
              <img src={c.avatar} alt={c.login} className="w-7 h-7 rounded-full" />
            ) : (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: colorFromString(c.login) }}
              >
                {c.login?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <a
                href={c.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium hover:text-brand-500 truncate block"
              >
                {c.login}
              </a>
              <div className="h-1.5 rounded-full bg-[var(--bg-soft)] overflow-hidden mt-1">
                <div
                  className="h-full bg-brand-500"
                  style={{ width: `${(c.contributions / max) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-xs text-[var(--text-soft)] font-medium">
              {c.contributions}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
