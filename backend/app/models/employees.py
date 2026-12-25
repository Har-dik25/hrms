from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

Status = Literal["Active", "Inactive", "On Leave"]


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    phone: str | None = Field(None, max_length=40)


class EmployeeUpdate(ProfileUpdate):
    first_name: str | None = Field(None, min_length=1)
    last_name: str | None = Field(None, min_length=1)
    email: EmailStr | None = None
    designation: str | None = None
    department: str | None = None
    joining_date: date | None = None
    status: Status | None = None
    auth_user_id: UUID | None = None


class EmployeeCreate(EmployeeUpdate):
    first_name: str = Field(min_length=1)
    last_name: str = Field(min_length=1)
    email: EmailStr
    joining_date: date
    status: Status = "Active"


class EmployeeResponse(EmployeeUpdate):
    model_config = ConfigDict(extra="ignore")
    id: int
    created_at: datetime
