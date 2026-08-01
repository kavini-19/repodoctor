"""History router: list, search, get, delete saved analyses."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Analysis, User
from ..schemas import HistoryItem, HistoryList, StatusResponse

router = APIRouter(prefix="/api", tags=["history"])


def _to_history_item(a: Analysis) -> HistoryItem:
    payload = a.payload or {}
    analysis = payload.get("analysis", {}) or {}
    scores = analysis.get("scores", {}) or {}
    return HistoryItem(
        id=a.id,
        repo_url=a.repo_url,
        repo_full_name=a.repo_full_name,
        repo_owner=a.repo_owner,
        repo_name=a.repo_name,
        repo_description=a.repo_description or "",
        is_demo=a.is_demo,
        created_at=a.created_at,
        health_score=scores.get("overall", 0),
        summary=analysis.get("summary", "")[:200],
    )


@router.get("/history", response_model=HistoryList)
def list_history(
    q: str = "",
    limit: int = 50,
    offset: int = 0,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Analysis).filter(Analysis.user_id == user.id)
    if q:
        like = f"%{q.lower()}%"
        query = query.filter(
            or_(
                Analysis.repo_full_name.ilike(like),
                Analysis.repo_owner.ilike(like),
                Analysis.repo_name.ilike(like),
                Analysis.repo_description.ilike(like),
            )
        )
    total = query.count()
    items = (
        query.order_by(Analysis.created_at.desc())
        .offset(offset)
        .limit(min(limit, 200))
        .all()
    )
    return HistoryList(items=[_to_history_item(a) for a in items], total=total)


@router.get("/history/{analysis_id}", response_model=HistoryItem)
def get_history_item(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    a = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == user.id)
        .first()
    )
    if not a:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return _to_history_item(a)


@router.delete("/history/{analysis_id}", response_model=StatusResponse)
def delete_history_item(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    a = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == user.id)
        .first()
    )
    if not a:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    db.delete(a)
    db.commit()
    return StatusResponse(status="ok", message="Analysis deleted.")
