from datetime import date, datetime
from typing import Literal
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field, PositiveInt


class ExpenseCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    employee_id: PositiveInt
    category: Literal["Travel", "Meals", "Internet", "Office Supplies", "Other"]
    description: str | None = None
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    claim_date: date


class ExpenseResponse(ExpenseCreate):
    model_config = ConfigDict(extra="ignore")
    id: UUID
    status: str
    created_at: datetime
