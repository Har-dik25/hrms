from fastapi import APIRouter
from pydantic import BaseModel, Field
from uuid import UUID

from app.auth import User
from app.common import first, now, scoped
from app.db import supabase

router = APIRouter(prefix="/training", tags=["Training"])


class Progress(BaseModel):
    progress_percent: int = Field(ge=0, le=100)


@router.get("/")
def courses(user: User, employee_id: int | None = None):
    return scoped("employee_training", user, employee_id,
                  fields="*, training_courses(title, description, duration_hours)").execute().data


@router.put("/{assignment_id}")
def update_progress(assignment_id: UUID, progress: Progress, user: User):
    percent = progress.progress_percent
    values = {"progress_percent": percent,
              "status": "Completed" if percent == 100 else "In Progress" if percent else "Not Started",
              "completion_date": now().date().isoformat() if percent == 100 else None}
    query = supabase.table("employee_training").update(values).eq("id", str(assignment_id))
    if not user.admin:
        query = query.eq("employee_id", user.scope())
    return first(query.execute())
