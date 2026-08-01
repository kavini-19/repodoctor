#!/usr/bin/env bash
# RepoDoctor AI - start both backend and frontend in one command.
# Usage:  ./start.sh
set -e
cd "$(dirname "$0")"
ROOT="$(pwd)"

echo "============================================================"
echo "  RepoDoctor AI - starting up"
echo "============================================================"

# ---- Backend ----
echo "[1/2] Starting FastAPI backend on http://localhost:8000 ..."
cd "$ROOT/backend"
if [ ! -d ".venv" ]; then
  echo "  Creating virtual environment..."
  python3 -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate
pip install -q -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload > "$ROOT/backend.log" 2>&1 &
BACKEND_PID=$!
deactivate
cd "$ROOT"

# ---- Frontend ----
echo "[2/2] Starting Vite frontend on http://localhost:5173 ..."
cd "$ROOT/frontend"
if [ ! -d "node_modules" ]; then
  echo "  Installing frontend dependencies..."
  npm install
fi
npm run dev > "$ROOT/frontend.log" 2>&1 &
FRONTEND_PID=$!
cd "$ROOT"

echo ""
echo "============================================================"
echo "  RepoDoctor AI is starting up!"
echo "  Frontend:  http://localhost:5173"
echo "  Backend:   http://localhost:8000   (docs: /docs)"
echo "  Logs:      ./backend.log  ./frontend.log"
echo ""
echo "  Press Ctrl+C to stop both servers."
echo "============================================================"

trap "echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
