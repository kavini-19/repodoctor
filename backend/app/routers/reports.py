"""Reports router: PDF download for a saved analysis."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Analysis, User
from ..services.report_service import generate_report

router = APIRouter(prefix="/api", tags=["reports"])


@router.post("/report/{analysis_id}")
def download_report(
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
    repo = payload.get("repository", {})
    analysis = payload.get("analysis", {})

    pdf_bytes = generate_report(repo, analysis)
    filename = f"repodoctor_{record.repo_owner}_{record.repo_name}.pdf".replace(
        "/", "_"
    ).replace(" ", "_")

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
