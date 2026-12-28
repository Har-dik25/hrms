from datetime import date, datetime
from typing import Literal
from uuid import UUID
from pydantic import BaseModel, Field, PositiveInt

Category = Literal["Laptop", "Monitor", "Phone", "Accessory", "Furniture", "Other"]
Status = Literal["Available", "Assigned", "Maintenance", "Retired"]


class AssetUpdate(BaseModel):
    name: str | None = None
    category: Category | None = None
    serial_number: str | None = None
    assigned_to: PositiveInt | None = None
    status: Status | None = None
    purchase_date: date | None = None


class AssetCreate(AssetUpdate):
    name: str = Field(min_length=1)
    category: Category
    status: Status = "Available"


class AssetResponse(AssetCreate):
    id: UUID | int
    created_at: datetime
