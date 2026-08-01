"""Pydantic schemas for request/response validation."""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


# ============================================================
# Auth
# ============================================================
PASSWORD_RULE = (
    "Password must be at least 8 characters long and include uppercase, "
    "lowercase, a number, and a special character."
)


def _validate_strong_password(v: str) -> str:
    if not isinstance(v, str) or len(v) < 8:
        raise ValueError(PASSWORD_RULE)
    has_upper = any(c.isupper() for c in v)
    has_lower = any(c.islower() for c in v)
    has_digit = any(c.isdigit() for c in v)
    has_special = any(not c.isalnum() for c in v)
    if not (has_upper and has_lower and has_digit and has_special):
        raise ValueError(PASSWORD_RULE)
    return v


class UserRegister(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=30)
    full_name: Optional[str] = None
    password: str

    @field_validator("password")
    @classmethod
    def strong(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("username")
    @classmethod
    def username_valid(cls, v: str) -> str:
        if not v.replace("_", "").replace("-", "").isalnum():
            raise ValueError(
                "Username may only contain letters, numbers, underscores and hyphens."
            )
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    username: str
    full_name: Optional[str] = None
    avatar_color: str = "#6366f1"
    bio: str = ""
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_color: Optional[str] = None


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class PasswordChange(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def strong(cls, v: str) -> str:
        return _validate_strong_password(v)


# ============================================================
# Analysis
# ============================================================
class AnalyzeRequest(BaseModel):
    repo_url: str
    save: bool = True


class AnalyzeResponse(BaseModel):
    id: Optional[str] = None
    is_demo: bool = False
    repository: Dict[str, Any]
    analysis: Dict[str, Any]


class HistoryItem(BaseModel):
    id: str
    repo_url: str
    repo_full_name: str
    repo_owner: str
    repo_name: str
    repo_description: str = ""
    is_demo: bool = False
    created_at: datetime
    health_score: int = 0
    summary: str = ""

    class Config:
        from_attributes = True


class HistoryList(BaseModel):
    items: List[HistoryItem]
    total: int


class ChatRequest(BaseModel):
    analysis_id: str
    message: str


class ChatTurn(BaseModel):
    role: str
    content: str
    created_at: Optional[datetime] = None


class ChatHistoryResponse(BaseModel):
    messages: List[ChatTurn]


class TogglePractice(BaseModel):
    is_done: bool


class StatusResponse(BaseModel):
    status: str
    message: Optional[str] = None
