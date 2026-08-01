"""FastAPI application entrypoint."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import init_db
from .routers import analysis, auth, chat, history, practices, reports

logger = logging.getLogger("repodoctor")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database...")
    init_db()
    logger.info("Database ready.")
    if not settings.has_gemini:
        logger.warning(
            "GEMINI_API_KEY is not set. Running in DEMO mode (heuristic analysis)."
        )
    else:
        logger.info("Gemini API key detected. Real AI analysis enabled.")
    yield


app = FastAPI(
    title="RepoDoctor AI",
    description="AI-Powered GitHub Repository Health Analyzer",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "name": "RepoDoctor AI",
        "version": "1.0.0",
        "docs": "/docs",
        "ai_enabled": settings.has_gemini,
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "ai_enabled": settings.has_gemini}


app.include_router(auth.router)
app.include_router(analysis.router)
app.include_router(chat.router)
app.include_router(history.router)
app.include_router(reports.router)
app.include_router(practices.router)
