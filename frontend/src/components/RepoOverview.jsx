import { Star, GitFork, CircleDot, Users, Scale, GitBranch, Eye, Clock } from "lucide-react";
import { formatNumber, formatDate } from "../services/utils";

function Stat({ icon: Icon, label, value, color = "text-brand-500" }) {
  return (
    <div className="card card-hover p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg bg-[var(--bg-soft)] flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-xl font-bold leading-tight">{value}</div>
        <div className="text-xs text-[var(--text-muted)] truncate">{label}</div>
      </div>
    </div>
  );
}

export default function RepoOverview({ repo }) {
  if (!repo) return null;
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex items-start gap-4">
          {repo.owner_avatar && (
            <img
              src={repo.owner_avatar}
              alt={repo.owner}
              className="w-12 h-12 rounded-lg"
            />
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold truncate">{repo.full_name}</h2>
            {repo.description && (
              <p className="text-sm text-[var(--text-soft)] mt-1">{repo.description}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {repo.topics?.slice(0, 8).map((t) => (
                <span key={t} className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs"
          >
            View on GitHub →
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat icon={Star} label="Stars" value={formatNumber(repo.stars)} color="text-amber-500" />
        <Stat icon={GitFork} label="Forks" value={formatNumber(repo.forks)} color="text-brand-500" />
        <Stat icon={CircleDot} label="Open Issues" value={formatNumber(repo.open_issues)} color="text-orange-500" />
        <Stat icon={Users} label="Contributors" value={formatNumber(repo.contributors_count)} color="text-emerald-500" />
        <Stat icon={Eye} label="Watchers" value={formatNumber(repo.watchers)} color="text-purple-500" />
        <Stat icon={Scale} label="License" value={repo.license || "None"} color="text-pink-500" />
        <Stat icon={GitBranch} label="Default Branch" value={repo.default_branch || "main"} color="text-blue-500" />
        <Stat icon={Clock} label="Last Push" value={formatDate(repo.pushed_at)} color="text-cyan-500" />
      </div>
    </div>
  );
}
