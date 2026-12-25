from fastapi import APIRouter

from app.auth import User
from app.common import first, now, scoped
from app.db import supabase
from app.models.attendance import AttendanceCreate, AttendanceResponse

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("/check-in", response_model=AttendanceResponse)
def check_in(attendance: AttendanceCreate, user: User):
    emp_id = user.scope(attendance.emp_id)
    stamp = now()
    # The unique (emp_id, attendance_date) constraint also handles simultaneous requests.
    return first(supabase.table("attendance").insert({
        "emp_id": emp_id, "attendance_date": stamp.date().isoformat(),
        "check_in": stamp.isoformat(), "status": "Present",
    }).execute())


@router.post("/check-out", response_model=AttendanceResponse)
def check_out(emp_id: int, user: User):
    user.scope(emp_id)
    stamp = now()
    result = (supabase.table("attendance").update({"check_out": stamp.isoformat()})
              .eq("emp_id", emp_id).eq("attendance_date", stamp.date().isoformat())
              .not_.is_("check_in", "null").is_("check_out", "null").execute())
    return first(result, "No open check-in today", 409)


@router.get("/{emp_id}", response_model=list[AttendanceResponse])
def history(emp_id: int, user: User):
    return scoped("attendance", user, emp_id, "emp_id").order("attendance_date", desc=True).execute().data
