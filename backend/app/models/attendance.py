from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, PositiveInt


class AttendanceCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    emp_id: PositiveInt


class AttendanceResponse(BaseModel):
    attendance_id: int
    emp_id: int
    attendance_date: date
    check_in: datetime | None = None
    check_out: datetime | None = None
    status: str | None = None
