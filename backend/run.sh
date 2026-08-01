#!/usr/bin/env bash
# Start the RepoDoctor AI backend.
set -e
cd "$(dirname "$0")"

if [ ! -d ".venv" ]; then
  echo "Creating virtual environment..."
  python3 -m venv .venv
fi

source .venv/bin/activate
pip install -q -r requirements.txt

echo "Starting FastAPI on http://localhost:8000"
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
