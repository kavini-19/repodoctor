"""Chat router: AI chat with repo context."""
from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Analysis, ChatMessage, User
from ..schemas import ChatHistoryResponse, ChatRequest, ChatTurn
from ..services.ai_service import chat_with_repo

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat")
def chat(
    payload: ChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = (
        db.query(Analysis)
        .filter(Analysis.id == payload.analysis_id, Analysis.user_id == user.id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    data = record.payload or {}
    repo = data.get("repository", {})
    analysis = data.get("analysis", {})

    # Save user message
    user_msg = ChatMessage(
        user_id=user.id,
        analysis_id=record.id,
        role="user",
        content=payload.message,
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # Load history (excluding the message we just added)
    history_msgs = (
        db.query(ChatMessage)
        .filter(ChatMessage.analysis_id == record.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    history = [
        {"role": m.role, "content": m.content}
        for m in history_msgs[:-1]  # exclude the just-added user message
    ]

    # Generate reply
    try:
        reply = chat_with_repo(repo, analysis, payload.message, history)
    except Exception as e:
        reply = f"I encountered an issue generating a response: {str(e)}"

    # Save assistant message
    ai_msg = ChatMessage(
        user_id=user.id,
        analysis_id=record.id,
        role="assistant",
        content=reply,
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return {
        "user_message": ChatTurn(
            role="user",
            content=payload.message,
            created_at=user_msg.created_at,
        ),
        "assistant_message": ChatTurn(
            role="assistant",
            content=reply,
            created_at=ai_msg.created_at,
        ),
    }


@router.get("/chat/{analysis_id}", response_model=ChatHistoryResponse)
def get_chat_history(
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
    msgs = (
        db.query(ChatMessage)
        .filter(ChatMessage.analysis_id == analysis_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return ChatHistoryResponse(
        messages=[
            ChatTurn(role=m.role, content=m.content, created_at=m.created_at)
            for m in msgs
        ]
    )
