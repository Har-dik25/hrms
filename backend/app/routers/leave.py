from fastapi import APIRouter

from app.auth import Admin, User
from app.common import first, scoped
from app.db import supabase
from app.models.leave import (LeaveBalanceResponse, LeaveRequestCreate,
                              LeaveRequestResponse, LeaveRequestUpdate)

router = APIRouter(prefix="/leave", tags=["Leave"])


@router.get("/types")
def types(user: User):
    return supabase.table("leave_types").select("leave_type_id, name").order("name").execute().data


@router.post("/apply", response_model=LeaveRequestResponse, status_code=201)
def apply(leave: LeaveRequestCreate, user: User):
    user.scope(leave.emp_id)
    data = leave.model_dump(mode="json")
    return first(supabase.table("leave_requests").insert({**data, "status": "Pending"}).execute())


@router.get("/", response_model=list[LeaveRequestResponse])
def requests(user: User, emp_id: int | None = None):
    query = scoped("leave_requests", user, emp_id, "emp_id", "*, leave_types(name)")
    return query.order("created_at", desc=True).execute().data


@router.get("/{emp_id}", response_model=list[LeaveRequestResponse])
def history(emp_id: int, user: User):
    return requests(user, emp_id)


@router.put("/{request_id}/status", response_model=LeaveRequestResponse)
def decide(request_id: int, update: LeaveRequestUpdate, user: Admin):
    result = (supabase.table("leave_requests").update(update.model_dump())
              .eq("request_id", request_id).eq("status", "Pending").execute())
    return first(result, "Request is no longer pending", 409)


@router.get("/balances/{emp_id}", response_model=list[LeaveBalanceResponse])
def balances(emp_id: int, user: User):
    return scoped("leave_balances", user, emp_id, "emp_id", "*, leave_types(name)").execute().data
