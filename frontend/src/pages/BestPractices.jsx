import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckSquare, Loader2, ArrowRight, BookOpen, Code, Shield, Wrench, Activity, GitBranch, FileText, Users } from "lucide-react";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import Checklist from "../components/Checklist";

const BEST_PRACTICE_GUIDES = [
  {
    icon: BookOpen,
    title: "Documentation",
    color: "text-blue-500",
    items: [
      "Maintain a comprehensive README with install, usage, and contributing sections",
      "Add inline API documentation (JSDoc, docstrings, etc.)",
      "Include architecture diagrams for non-trivial projects",
      "Keep a CHANGELOG.md for every release",
      "Write tutorials for complex workflows",
    ],
  },
  {
    icon: Code,
    title: "Code Quality",
    color: "text-purple-500",
    items: [
      "Use a linter (ESLint, Ruff, golangci-lint) and enforce it in CI",
      "Apply a consistent formatter (Prettier, Black, gofmt)",
      "Aim for >80% test coverage on critical paths",
      "Keep functions small and single-responsibility",
      "Use meaningful names - code is read more than written",
    ],
  },
  {
    icon: Shield,
    title: "Security",
    color: "text-red-500",
    items: [
      "Add a LICENSE file - MIT or Apache 2.0 are good defaults",
      "Pin and regularly update dependencies (Dependabot, Renovate)",
      "Scan for known vulnerabilities (npm audit, safety, snyk)",
      "Never commit secrets - use .env and add it to .gitignore",
      "Add a SECURITY.md for responsible disclosure",
    ],
  },
  {
    icon: Wrench,
    title: "Maintainability",
    color: "text-amber-500",
    items: [
      "Separate source, tests, docs, and config directories",
      "Use TypeScript / type hints where supported",
      "Refactor when you see duplication - don't wait for 'later'",
      "Document architectural decisions (ADRs)",
      "Keep the dependency graph shallow",
    ],
  },
  {
    icon: Activity,
    title: "Activity & Maintenance",
    color: "text-emerald-500",
    items: [
      "Set up CI to run tests on every PR (GitHub Actions, etc.)",
      "Triage issues weekly - close stale ones, label by priority",
      "Use semantic versioning (v1.2.3) for releases",
      "Maintain a CONTRIBUTING.md and CODE_OF_CONDUCT.md",
      "Recruit multiple maintainers to reduce bus factor",
    ],
  },
  {
    icon: GitBranch,
    title: "Git Workflow",
    color: "text-cyan-500",
    items: [
      "Use feature branches and pull requests - never push to main",
      "Write clear commit messages (Conventional Commits)",
      "Keep PRs small and focused - under 400 lines when possible",
      "Require at least one approval before merging",
      "Squash-merge to keep history clean",
    ],
  },
  {
    icon: FileText,
    title: "Release Process",
    color: "text-pink-500",
    items: [
      "Automate releases (semantic-release, release-please)",
      "Publish changelogs with each release",
      "Tag releases in Git with the version number",
      "Maintain LTS branches for major versions",
      "Communicate breaking changes clearly",
    ],
  },
  {
    icon: Users,
    title: "Community",
    color: "text-indigo-500",
    items: [
      "Add 'good first issue' labels for newcomers",
      "Respond to issues and PRs within 7 days",
      "Recognize contributors in your README",
      "Provide templates for issues and PRs (.github/ISSUE_TEMPLATE/)",
      "Foster a welcoming, inclusive environment",
    ],
  },
];

export default function BestPractices() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [analyses, setAnalyses] = useState([]);
  const [selectedId, setSelectedId] = useState(params.get("analysis") || "");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/history?limit=100");
        setAnalyses(res.data.items || []);
        const initialId = params.get("analysis") || res.data.items?.[0]?.id;
        if (initialId) setSelectedId(initialId);
      } catch (e) {
        toast.error(apiError(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  useEffect(() => {
    if (!selectedId) {
      setItems([]);
      return;
    }
    (async () => {
      try {
        const res = await api.get(`/api/practices/${selectedId}`);
        setItems(res.data.items || []);
      } catch (e) {
        toast.error(apiError(e));
      }
    })();
  }, [selectedId, toast]);

  const handleToggle = async (item, index) => {
    const newItems = items.map((it, i) =>
      i === index ? { ...it, is_done: !it.is_done } : it
    );
    setItems(newItems);
    try {
      await api.post(
        `/api/practices/${selectedId}?item_text=${encodeURIComponent(item.item)}`,
        { is_done: newItems[index].is_done }
      );
    } catch (e) {
      setItems(items);
      toast.error(apiError(e));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <CheckSquare className="w-6 h-6" /> Best Practices
        </h1>
        <p className="text-sm text-[var(--text-soft)] mt-0.5">
          Track your repository's compliance with industry best practices.
        </p>
      </div>

      {/* Per-analysis checklist */}
      {analyses.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h2 className="font-semibold">Repository Checklist</h2>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="input max-w-xs"
            >
              {analyses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.repo_full_name}
                </option>
              ))}
            </select>
          </div>
          {loading ? (
            <div className="py-8 flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
            </div>
          ) : items.length > 0 ? (
            <Checklist items={items} onToggle={handleToggle} />
          ) : (
            <p className="text-sm text-[var(--text-muted)]">No checklist available.</p>
          )}
        </div>
      )}

      {/* Guides */}
      <div>
        <h2 className="font-semibold mb-3">Best Practice Guides</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BEST_PRACTICE_GUIDES.map((g) => (
            <div key={g.title} className="card card-hover p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg bg-[var(--bg-soft)] flex items-center justify-center ${g.color}`}>
                  <g.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold">{g.title}</h3>
              </div>
              <ul className="space-y-2">
                {g.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-soft)]">
                    <span className={`mt-1.5 w-1.5 h-1.5 rounded-full ${g.color.replace("text-", "bg-")} flex-shrink-0`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="card p-5 flex items-center justify-between flex-wrap gap-3 bg-gradient-to-r from-brand-50 to-purple-50 dark:from-brand-900/20 dark:to-purple-900/20">
        <div>
          <h3 className="font-semibold">Run a new analysis</h3>
          <p className="text-sm text-[var(--text-soft)]">
            Get an AI-generated checklist tailored to your repository.
          </p>
        </div>
        <button onClick={() => navigate("/analyze")} className="btn-primary">
          Analyze Repository <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
