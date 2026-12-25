from datetime import date
from typing import Literal
from pydantic import BaseModel, ConfigDict, PositiveInt, model_validator


class LeaveRequestCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    emp_id: PositiveInt
    leave_type_id: PositiveInt
    from_date: date
    to_date: date
    reason: str | None = None

    @model_validator(mode="after")
    def valid_dates(self):
        if self.from_date > self.to_date:
            raise ValueError("End date cannot precede start date")
        return self


class LeaveRequestUpdate(BaseModel):
    status: Literal["Approved", "Rejected"]


class LeaveRequestResponse(LeaveRequestCreate):
    model_config = ConfigDict(extra="ignore")
    request_id: int
    status: str
    leave_types: dict | None = None


class LeaveBalanceResponse(BaseModel):
    balance_id: int
    emp_id: int
    leave_type_id: int
    balance: int
    leave_types: dict | None = None
