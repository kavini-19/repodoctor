"""Analysis router: analyze a repo, retrieve saved analysis."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Analysis, User
from ..schemas import AnalyzeRequest, AnalyzeResponse, HistoryItem
from ..services.ai_service import analyze_repository
from ..services.github_service import GitHubError, RateLimitError, get_repository_data

router = APIRouter(prefix="/api", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_repo(
    payload: AnalyzeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        repo = await get_repository_data(payload.repo_url)
    except RateLimitError as e:
        raise HTTPException(status_code=429, detail=e.message)
    except GitHubError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch repository: {str(e)}",
        )

    analysis = analyze_repository(repo)
    is_demo = analysis.get("_demo", False) or analysis.get("_fallback", False)

    saved_id = None
    if payload.save:
        record = Analysis(
            user_id=user.id,
            repo_url=repo.get("html_url", payload.repo_url),
            repo_full_name=repo.get("full_name", ""),
            repo_owner=repo.get("owner", ""),
            repo_name=repo.get("name", ""),
            repo_description=repo.get("description", "") or "",
            is_demo=is_demo,
            payload={"repository": repo, "analysis": analysis},
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        saved_id = record.id

    return AnalyzeResponse(
        id=saved_id,
        is_demo=is_demo,
        repository=repo,
        analysis=analysis,
    )


@router.get("/analyses/{analysis_id}", response_model=AnalyzeResponse)
def get_analysis(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == user.id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    payload = record.payload or {}
    return AnalyzeResponse(
        id=record.id,
        is_demo=record.is_demo,
        repository=payload.get("repository", {}),
        analysis=payload.get("analysis", {}),
    )
