from fastapi import APIRouter

from app.auth import User
from app.common import first, scoped
from app.db import supabase
from app.models.finance import ExpenseCreate, ExpenseResponse

router = APIRouter(prefix="/finance", tags=["Finance"])


@router.get("/expenses", response_model=list[ExpenseResponse])
def expenses(user: User, employee_id: int | None = None):
    return scoped("expenses", user, employee_id).order("claim_date", desc=True).execute().data


@router.post("/expenses", response_model=ExpenseResponse, status_code=201)
def create(expense: ExpenseCreate, user: User):
    user.scope(expense.employee_id)
    data = expense.model_dump(mode="json")
    return first(supabase.table("expenses").insert({**data, "status": "Pending"}).execute())
