from fastapi import APIRouter

from app.auth import User
from app.common import first, scoped
from app.db import supabase
from app.models.performance import GoalCreate, GoalResponse
from app.routers.training import Progress
from uuid import UUID

router = APIRouter(prefix="/performance", tags=["Performance"])


@router.get("/goals", response_model=list[GoalResponse])
def goals(user: User, employee_id: int | None = None):
    return scoped("goals", user, employee_id).order("due_date").execute().data


@router.post("/goals", response_model=GoalResponse, status_code=201)
def create(goal: GoalCreate, user: User):
    user.scope(goal.employee_id)
    return first(supabase.table("goals").insert(goal.model_dump(mode="json")).execute())


@router.put("/goals/{goal_id}", response_model=GoalResponse)
def update(goal_id: UUID, progress: Progress, user: User):
    percent = progress.progress_percent
    values = {"progress_percent": percent,
              "status": "Completed" if percent == 100 else "In Progress" if percent else "Not Started"}
    query = supabase.table("goals").update(values).eq("id", str(goal_id))
    if not user.admin:
        query = query.eq("employee_id", user.scope())
    return first(query.execute())
