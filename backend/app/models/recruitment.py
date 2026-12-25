from datetime import datetime
from typing import Literal
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, HttpUrl

Stage = Literal["Applied", "Interview", "Offer", "Hired", "Rejected"]


class CandidateUpdate(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None
    role: str | None = None
    status: Stage | None = None
    rating: int | None = Field(None, ge=0, le=5)
    resume_url: HttpUrl | None = None


class CandidateCreate(CandidateUpdate):
    full_name: str = Field(min_length=1)
    email: EmailStr
    role: str = Field(min_length=1)
    status: Stage = "Applied"
    rating: int = Field(0, ge=0, le=5)


class Candidate(CandidateUpdate):
    id: UUID
    created_at: datetime
