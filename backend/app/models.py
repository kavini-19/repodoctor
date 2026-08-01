"""SQLAlchemy ORM models."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, DateTime, Text, JSON, ForeignKey, Integer, Boolean
from sqlalchemy.orm import relationship

from .database import Base


def _uuid() -> str:
    return uuid.uuid4().hex


def _now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """Registered user."""

    __tablename__ = "users"

    id = Column(String, primary_key=True, default=_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)
    avatar_color = Column(String, default="#6366f1")
    bio = Column(Text, default="")
    created_at = Column(DateTime, default=_now)
    updated_at = Column(DateTime, default=_now, onupdate=_now)

    analyses = relationship(
        "Analysis", back_populates="user", cascade="all, delete-orphan"
    )
    chat_messages = relationship(
        "ChatMessage", back_populates="user", cascade="all, delete-orphan"
    )


class Analysis(Base):
    """Saved repository analysis."""

    __tablename__ = "analyses"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    repo_url = Column(String, nullable=False)
    repo_full_name = Column(String, nullable=False)
    repo_owner = Column(String, nullable=False)
    repo_name = Column(String, nullable=False)
    repo_description = Column(Text, default="")
    is_demo = Column(Boolean, default=False)
    payload = Column(JSON, nullable=False)  # Full analysis result
    created_at = Column(DateTime, default=_now)

    user = relationship("User", back_populates="analyses")
    chat_messages = relationship(
        "ChatMessage", back_populates="analysis", cascade="all, delete-orphan"
    )


class ChatMessage(Base):
    """Chat message in an analysis thread."""

    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    analysis_id = Column(
        String, ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False
    )
    role = Column(String, nullable=False)  # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=_now)

    user = relationship("User", back_populates="chat_messages")
    analysis = relationship("Analysis", back_populates="chat_messages")


class BestPractice(Base):
    """User-toggleable best-practice checklist item (per analysis)."""

    __tablename__ = "best_practices"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    analysis_id = Column(
        String, ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False
    )
    item_text = Column(Text, nullable=False)
    is_done = Column(Boolean, default=False)
    created_at = Column(DateTime, default=_now)
