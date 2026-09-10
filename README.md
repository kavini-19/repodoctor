# RepoDoctor AI — AI-Powered GitHub Repository Health Analyzer

🚀 **Live Demo**: [https://repodoctor.vercel.app](https://repodoctor.vercel.app)

A production-ready, full-stack web application that diagnoses the health of any
public GitHub repository using AI. Paste a repo URL, register an account, and
get an instant health report with scores, problems, AI solutions, an
improvement roadmap, and an interactive AI chat assistant that knows your
repository.

![tech](https://img.shields.io/badge/Backend-FastAPI-009688)
![tech](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB)
![tech](https://img.shields.io/badge/AI-Google%20Gemini-4285F4)
![tech](https://img.shields.io/badge/DB-SQLite-003B57)
![tech](https://img.shields.io/badge/Auth-bcrypt%20%2B%20JWT-orange)

---

## Features

### Authentication & Security
- Register / Login with bcrypt-hashed passwords
- Strong password validation (≥8 chars, uppercase, lowercase, number, special)
- JWT bearer tokens (7-day expiry)
- Per-user analysis history and chat history

### Core Analysis
- Paste any public GitHub repository URL
- Fetches live data: name, owner, description, languages, stars, forks, open
  issues, contributors, license, README, folder structure, recent commits,
  topics, default branch, timestamps
- AI generates:
  - Overall **Health Score** (0–100) with an animated radial gauge
  - Sub-scores: **Documentation**, **Maintainability**, **Security**,
    **Repository Activity**
  - AI-generated repository summary
  - Detected strengths
  - Detected technologies / tech stack
  - **Top 5 problems**, each with:
    - Why it matters
    - Practical AI solution
    - Priority (High / Medium / Low)
    - Estimated effort to fix
  - Best-practices checklist (per-repo, toggleable)
  - Improvement roadmap (4 phases with time estimates)
  - AI recommendations
  - Future scope (8 planned features)

### Dashboard
- Animated radial health-score gauge
- 4 sub-score cards with progress bars
- AI summary card
- Quick stats (stars, issues, contributors, commits)
- Top problems preview
- Recent analyses sidebar
- Empty state with quick-start CTA

### Sidebar Navigation
- Dashboard
- Analyze Repository
- Analysis History
- AI Chat
- Reports
- Best Practices
- Settings
- Profile
- About

### AI Chat
Ask the repository anything, with full repo context:
- "Explain this project"
- "What should I fix first?"
- "How can I improve my project?"
- "Explain the folder structure."
- "Suggest a better architecture."
- "How can I make this project production-ready?"

Markdown-rendered AI replies, suggested-question chips, copy-to-clipboard,
typing indicator, full chat history per analysis.

### Reports
- Full single-page analysis report
- All sections: scores, summary, repo overview, tech stack, strengths,
  problems, checklist (toggleable), roadmap, recommendations
- Repository selector (switch between saved analyses)
- **Download PDF** (ReportLab-generated, branded)

### Best Practices
- Per-analysis toggleable checklist (saved per user)
- 8 best-practice guides covering Documentation, Code Quality, Security,
  Maintainability, Activity, Git Workflow, Release Process, Community

### Extras
- **Dark / Light mode** (persisted, system-preference detection)
- Loading skeletons, animated gauges, slide-up cards, pulse-soft indicators
- Graceful error handling with toast notifications
- Invalid GitHub URL handling
- GitHub API rate-limit handling with guided error UI
- **Demo mode** — heuristic analyzer runs when no Gemini key is configured,
  so the entire app is explorable without any external API dependencies
- Fully responsive UI (mobile sidebar drawer, desktop sticky sidebar)

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18 + Vite 5 + Tailwind CSS 3 + React Router 6 |
| Backend    | FastAPI (Python) + SQLAlchemy + SQLite |
| AI         | Google Gemini (`gemini-1.5-flash`) |
| External   | GitHub REST API v2022-11-28 |
| Auth       | bcrypt + PyJWT |
| PDF        | ReportLab |
| Icons      | lucide-react |
| Markdown   | react-markdown + remark-gfm |

---

## Project Structure

```
repodoctor/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entrypoint
│   │   ├── config.py            # Env-based settings
│   │   ├── database.py          # SQLAlchemy + SQLite
│   │   ├── models.py            # User, Analysis, ChatMessage, BestPractice
│   │   ├── schemas.py           # Pydantic models + password validation
│   │   ├── auth.py              # bcrypt + JWT + current-user dependency
│   │   ├── routers/
│   │   │   ├── auth.py          # register, login, me, change-password
│   │   │   ├── analysis.py      # POST /api/analyze, GET /api/analyses/{id}
│   │   │   ├── chat.py          # POST /api/chat, GET /api/chat/{id}
│   │   │   ├── history.py       # GET/DELETE /api/history
│   │   │   ├── reports.py       # POST /api/report/{id} (PDF)
│   │   │   └── practices.py     # GET/POST /api/practices/{id}
│   │   └── services/
│   │       ├── github_service.py  # GitHub REST API client
│   │       ├── ai_service.py      # Gemini chat completions
│   │       ├── report_service.py  # PDF generation (ReportLab)
│   │       └── demo_service.py    # Heuristic fallback analyzer
│   ├── requirements.txt
│   ├── .env.example
│   └── run.sh
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Router + protected/public routes
│   │   ├── main.jsx             # Entry, providers
│   │   ├── index.css            # Tailwind + theme tokens
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── services/
│   │   │   ├── api.js           # axios instance + interceptors
│   │   │   └── utils.js         # formatters, validators
│   │   ├── components/
│   │   │   ├── Layout.jsx          # Sidebar + topbar shell
│   │   │   ├── LoadingScreen.jsx
│   │   │   ├── HealthGauge.jsx     # Animated radial gauge
│   │   │   ├── ScoreCard.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── RepoOverview.jsx
│   │   │   ├── TechStack.jsx
│   │   │   ├── Strengths.jsx
│   │   │   ├── Problems.jsx
│   │   │   ├── Checklist.jsx
│   │   │   ├── Roadmap.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── Contributors.jsx
│   │   │   ├── Languages.jsx
│   │   │   ├── CommitActivity.jsx
│   │   │   └── FolderStructure.jsx
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Register.jsx     # with live password-strength meter
│   │       ├── Dashboard.jsx
│   │       ├── Analyze.jsx
│   │       ├── History.jsx
│   │       ├── Chat.jsx
│   │       ├── Reports.jsx
│   │       ├── BestPractices.jsx
│   │       ├── Settings.jsx
│   │       ├── Profile.jsx
│   │       └── About.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js           # proxies /api -> :8000
│   ├── tailwind.config.js
│   └── postcss.config.js
├── start.sh                     # runs both servers
└── README.md
```

---

## Quick Start

### Option A — One command (recommended)

```bash
cd repodoctor
chmod +x start.sh
./start.sh
```

Then open **http://localhost:5173**.

### Option B — Manual (two terminals)

**Terminal 1 — Backend:**
```bash
cd repodoctor/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd repodoctor/frontend
npm install
npm run dev
```

Then open **http://localhost:5173**.

> Backend API docs (Swagger UI): **http://localhost:8000/docs**

---

## Configuration (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes (for real AI) | Your Google Gemini API key from https://aistudio.google.com/app/apikey |
| `GEMINI_MODEL` | No | Default `gemini-1.5-flash` |
| `JWT_SECRET` | Yes (change in prod) | Secret for signing JWT tokens |
| `JWT_EXPIRE_MINUTES` | No | Default `10080` (7 days) |
| `GITHUB_TOKEN` | Recommended | Raises GitHub rate limit from 60 to 5000 req/hour. Create at https://github.com/settings/tokens (no scopes needed for public repos) |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |

> If `GEMINI_API_KEY` is missing or invalid, the app automatically falls back
> to **demo mode** (clearly labeled in the UI) so you can still explore every
> feature using heuristic analysis. Real AI analysis activates the moment a
> valid key is provided.

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/register` | No | Register a new account |
| `POST` | `/api/auth/login` | No | Login, returns JWT |
| `GET`  | `/api/auth/me` | Yes | Current user profile |
| `PATCH`| `/api/auth/me` | Yes | Update profile (full_name, bio, avatar_color) |
| `POST` | `/api/auth/change-password` | Yes | Change password (validates new strength) |
| `POST` | `/api/analyze` | Yes | Analyze a repo (body: `{"repo_url": "...", "save": true}`) |
| `GET`  | `/api/analyses/{id}` | Yes | Get a saved analysis |
| `POST` | `/api/chat` | Yes | Ask a question about a repo |
| `GET`  | `/api/chat/{analysis_id}` | Yes | Get chat history for an analysis |
| `GET`  | `/api/history?q=` | Yes | List / search previous analyses |
| `GET`  | `/api/history/{id}` | Yes | Get a saved analysis summary |
| `DELETE` | `/api/history/{id}` | Yes | Delete a saved analysis |
| `POST` | `/api/report/{id}` | Yes | Download PDF report |
| `GET`  | `/api/practices/{id}` | Yes | Get per-analysis checklist state |
| `POST` | `/api/practices/{id}?item_text=` | Yes | Toggle a checklist item |

---

## How It Works

1. **Auth** — Passwords are bcrypt-hashed on register. Login returns a JWT
   that the frontend attaches to all requests via an axios interceptor.
   Strong password validation is enforced both client-side (live meter) and
   server-side (Pydantic validator).
2. **GitHub fetch** — `github_service.py` calls the GitHub REST API in
   parallel for repo info, languages, contributors, README, folder tree
   (recursive), and recent commits. It detects and surfaces rate-limit
   errors with a helpful UI guiding the user to set a `GITHUB_TOKEN`.
3. **AI analysis** — `ai_service.py` compresses the repo data into a focused
   prompt and asks Gemini (in JSON mode) for a structured health report.
   The response is validated and scores clamped to 0–100.
4. **Persistence** — Each analysis is saved to SQLite as JSON, enabling
   history, search, re-analysis, and PDF download later. Chat messages are
   also persisted per analysis.
5. **PDF report** — `report_service.py` renders a clean, branded PDF with
   score bars, summary, problems, checklist, and roadmap.
6. **Chat** — The chat endpoint passes the repo snapshot + analysis as
   context to Gemini, so answers are grounded in the actual repository.

---

## Future Scope

The About page lists these planned enhancements:
- Pull Request Review
- Security Vulnerability Detection
- Code Smell Detection
- Change Impact Analysis
- Automatic Test Case Suggestions
- Technical Debt Tracking
- CI/CD Recommendations
- Multi-Repository Comparison

---

## Troubleshooting

**"GitHub API rate limit exceeded"**
The unauthenticated GitHub limit is 60 requests/hour per IP. Add a
`GITHUB_TOKEN` to `backend/.env` (no scopes needed) to raise it to 5000/hour.

**"Demo Mode" banner appears**
Your `GEMINI_API_KEY` is missing, invalid, or region-blocked. Get a fresh key
from https://aistudio.google.com/app/apikey and restart the backend.

**CORS errors in the browser**
Make sure your frontend origin is listed in `CORS_ORIGINS` in `backend/.env`.
With the Vite proxy, the frontend talks to `/api` on the same origin, so this
is usually not needed in dev.

**Password validation fails**
Passwords must be ≥8 characters and include uppercase, lowercase, a number,
and a special character. The Register page shows a live checklist.

---

## License

MIT — provided as-is for educational and productivity use.
