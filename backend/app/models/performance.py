from datetime import date, datetime
from typing import Literal
from uuid import UUID
from pydantic import BaseModel, Field, PositiveInt


class GoalCreate(BaseModel):
    employee_id: PositiveInt
    title: str = Field(min_length=1)
    description: str | None = None
    status: Literal["Not Started", "In Progress", "Completed", "Cancelled"] = "Not Started"
    progress_percent: int = Field(0, ge=0, le=100)
    due_date: date | None = None
    priority: Literal["Low", "Medium", "High", "Critical"] | None = None


class GoalResponse(GoalCreate):
    id: UUID
    created_at: datetime
