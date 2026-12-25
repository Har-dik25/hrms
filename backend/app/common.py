from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import HTTPException

from app.auth import Principal
from app.config import settings
from app.db import supabase

timezone = ZoneInfo(settings.HR_TIMEZONE)


def now():
    return datetime.now(timezone)


def first(result, message="Record not found", status=404):
    if not result.data:
        raise HTTPException(status, message)
    return result.data[0]


def changes(model):
    values = model.model_dump(mode="json", exclude_unset=True)
    if not values:
        raise HTTPException(422, "No changes submitted")
    return values


def scoped(table, user: Principal, employee_id=None, column="employee_id", fields="*"):
    owner = user.scope(employee_id)
    query = supabase.table(table).select(fields)
    return query if owner is None else query.eq(column, owner)
