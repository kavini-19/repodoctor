"""Best practices router: toggle per-analysis checklist items."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Analysis, BestPractice, User
from ..schemas import StatusResponse, TogglePractice

router = APIRouter(prefix="/api", tags=["practices"])


@router.get("/practices/{analysis_id}")
def list_practices(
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

    saved = (
        db.query(BestPractice)
        .filter(
            BestPractice.analysis_id == analysis_id,
            BestPractice.user_id == user.id,
        )
        .all()
    )
    saved_map = {p.item_text: p.is_done for p in saved}

    payload = record.payload or {}
    analysis = payload.get("analysis", {})
    checklist = analysis.get("checklist", []) or []

    items = []
    for c in checklist:
        text = c.get("item", "") if isinstance(c, dict) else str(c)
        items.append({
            "item": text,
            "is_done": saved_map.get(text, c.get("done", False) if isinstance(c, dict) else False),
        })
    return {"items": items}


@router.post("/practices/{analysis_id}", response_model=StatusResponse)
def toggle_practice(
    analysis_id: str,
    payload: TogglePractice,
    item_text: str = "",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not item_text:
        raise HTTPException(status_code=400, detail="item_text query param is required.")
    record = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == user.id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    existing = (
        db.query(BestPractice)
        .filter(
            BestPractice.analysis_id == analysis_id,
            BestPractice.user_id == user.id,
            BestPractice.item_text == item_text,
        )
        .first()
    )
    if existing:
        existing.is_done = payload.is_done
    else:
        bp = BestPractice(
            user_id=user.id,
            analysis_id=analysis_id,
            item_text=item_text,
            is_done=payload.is_done,
        )
        db.add(bp)
    db.commit()
    return StatusResponse(status="ok", message="Practice updated.")
