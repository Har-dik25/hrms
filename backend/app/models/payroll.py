from datetime import date, datetime
from decimal import Decimal
from uuid import UUID
from pydantic import BaseModel


class PayrollResponse(BaseModel):
    id: UUID
    employee_id: int
    month: str
    basic_salary: Decimal
    allowances: Decimal = 0
    deductions: Decimal = 0
    net_pay: Decimal
    status: str
    payment_date: date | None = None
    created_at: datetime
