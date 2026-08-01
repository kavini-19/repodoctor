import {
  Info, Stethoscope, Cpu, Github, Database, Shield, Zap, BookOpen,
  Code, GitBranch, Layers, Rocket, AlertTriangle, Wrench, Activity,
} from "lucide-react";

const TECH = [
  { icon: Code, name: "React 18", desc: "UI library (Vite)" },
  { icon: Layers, name: "Tailwind CSS", desc: "Utility-first styling" },
  { icon: Cpu, name: "FastAPI", desc: "Python web framework" },
  { icon: Database, name: "SQLite", desc: "Embedded database (SQLAlchemy)" },
  { icon: Zap, name: "Google Gemini", desc: "AI analysis & chat" },
  { icon: Github, name: "GitHub API", desc: "Repository data fetch" },
  { icon: Shield, name: "bcrypt + JWT", desc: "Secure auth" },
  { icon: BookOpen, name: "ReportLab", desc: "PDF generation" },
];

const FUTURE_SCOPE = [
  { icon: GitBranch, title: "Pull Request Review", desc: "AI-assisted PR review with line-by-line suggestions" },
  { icon: Shield, title: "Security Vulnerability Detection", desc: "Automated CVE scanning of dependencies and code" },
  { icon: AlertTriangle, title: "Code Smell Detection", desc: "Identify code smells and anti-patterns" },
  { icon: Activity, title: "Change Impact Analysis", desc: "Predict the blast radius of changes before merging" },
  { icon: Wrench, title: "Automatic Test Case Suggestions", desc: "AI-generated test cases to improve coverage" },
  { icon: Cpu, title: "Technical Debt Tracking", desc: "Track and prioritize technical debt over time" },
  { icon: Rocket, title: "CI/CD Recommendations", desc: "Optimize pipeline performance and reliability" },
  { icon: Layers, title: "Multi-Repository Comparison", desc: "Compare health metrics across your portfolio" },
];

export default function About() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Hero */}
      <div className="card overflow-hidden relative">
        <div className="absolute inset-0 gradient-bg opacity-10" />
        <div className="relative p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center">
              <Stethoscope className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">RepoDoctor AI</h1>
              <p className="text-[var(--text-soft)]">AI-Powered GitHub Repository Health Analyzer</p>
            </div>
          </div>
          <p className="text-[var(--text)] leading-relaxed">
            RepoDoctor AI is a production-ready, full-stack web application that diagnoses the
            health of any public GitHub repository using AI. Paste a repo URL and get an instant
            health report with scores across four dimensions, top problems with practical AI
            solutions, an improvement roadmap, and an interactive AI chat assistant that knows
            your repository inside-out.
          </p>
        </div>
      </div>

      {/* Tech stack */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-brand-500" />
          Tech Stack
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TECH.map((t) => (
            <div key={t.name} className="card p-4 text-center">
              <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-500 flex items-center justify-center mx-auto mb-2">
                <t.icon className="w-5 h-5" />
              </div>
              <div className="font-medium text-sm">{t.name}</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{t.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-emerald-500" />
          Key Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { title: "Secure Authentication", desc: "Bcrypt-hashed passwords, JWT tokens, and strong password validation." },
            { title: "AI Health Analysis", desc: "Overall + 4 sub-scores (documentation, maintainability, security, activity)." },
            { title: "Top 5 Problems", desc: "Each with why it matters, AI solution, priority, and estimated time to fix." },
            { title: "Improvement Roadmap", desc: "4-phase plan from immediate to long-term, with time estimates." },
            { title: "AI Chat Assistant", desc: "Ask anything about your repository - the AI has full context." },
            { title: "PDF Reports", desc: "Download branded, professional PDF reports of any analysis." },
            { title: "Analysis History", desc: "Save and search all your past analyses. Re-open with one click." },
            { title: "Dark / Light Mode", desc: "Persistent theme toggle with system preference detection." },
            { title: "Demo Mode", desc: "Works without any API key - heuristic analysis still provides value." },
            { title: "Responsive UI", desc: "Mobile-first design with modern cards, icons, gradients, and animations." },
            { title: "Rate-limit Handling", desc: "Graceful UI for GitHub API rate limits with guidance." },
            { title: "Best Practices Tracker", desc: "Per-analysis checklist you can toggle as you fix things." },
          ].map((f) => (
            <div key={f.title} className="card card-hover p-4">
              <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-sm text-[var(--text-soft)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Future scope */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-amber-500" />
          Future Scope
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FUTURE_SCOPE.map((f) => (
            <div key={f.title} className="card card-hover p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-500 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">{f.title}</h3>
                <p className="text-sm text-[var(--text-soft)] mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-purple-500" />
          How It Works
        </h2>
        <div className="card p-5">
          <ol className="space-y-3">
            {[
              { title: "GitHub Fetch", desc: "The backend calls GitHub REST API in parallel for repo info, languages, contributors, README, folder tree (recursive), and recent commits. Rate-limit errors are surfaced with a helpful UI." },
              { title: "AI Analysis", desc: "Repo data is compressed into a focused prompt and sent to Google Gemini, which returns a structured JSON health report. The response is validated and scores clamped to 0–100." },
              { title: "Persistence", desc: "Each analysis is saved to SQLite as JSON, enabling history, search, re-analysis, and PDF download later." },
              { title: "PDF Report", desc: "ReportLab renders a clean, branded PDF with score bars, summary, problems, checklist, and roadmap." },
              { title: "AI Chat", desc: "The chat endpoint passes the repo snapshot + analysis as context to Gemini, so answers are grounded in the actual repository." },
            ].map((s, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <div>
                  <h4 className="font-semibold text-sm">{s.title}</h4>
                  <p className="text-sm text-[var(--text-soft)] mt-0.5">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Footer */}
      <div className="card p-5 text-center">
        <p className="text-sm text-[var(--text-soft)]">
          Built with ❤️ using React, FastAPI, Tailwind CSS, and Google Gemini.
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-2">
          © 2024 RepoDoctor AI · MIT License · v1.0.0
        </p>
      </div>
    </div>
  );
}
