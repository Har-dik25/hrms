from collections import defaultdict
from datetime import timedelta

from fastapi import APIRouter

from app.auth import User
from app.common import now, scoped

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def stats(user: User):
    today = now().date()
    days = [(today - timedelta(days=i)).isoformat() for i in reversed(range(7))]
    employees = scoped("employees", user, column="id", fields="id, status").execute().data
    punches = (scoped("attendance", user, column="emp_id",
                      fields="emp_id, attendance_date, check_in, check_out")
               .gte("attendance_date", days[0]).lte("attendance_date", days[-1]).execute().data)
    leave = (scoped("leave_requests", user, column="emp_id",
                    fields="emp_id, from_date, to_date").eq("status", "Approved")
             .lte("from_date", days[-1]).gte("to_date", days[0]).execute().data)
    present = defaultdict(set)
    for punch in punches:
        if punch["check_in"]:
            present[punch["attendance_date"]].add(punch["emp_id"])
    week = [{"date": day, "present": len(present[day]),
             "away": len({r["emp_id"] for r in leave if r["from_date"] <= day <= r["to_date"]})}
            for day in days]
    return {"total": len(employees), "active": sum(r["status"] == "Active" for r in employees),
            "week": week, "today": days[-1],
            "check_in": next((p for p in punches if p["emp_id"] == user.employee_id
                              and p["attendance_date"] == days[-1]), None)}
