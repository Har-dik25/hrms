from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase_auth.errors import AuthApiError

from app.db import supabase

bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class Principal:
    admin: bool
    employee_id: int | None

    def scope(self, requested: int | None = None) -> int | None:
        if self.admin:
            return requested
        if self.employee_id is None or requested not in (None, self.employee_id):
            raise HTTPException(403, "Access denied")
        return self.employee_id


def current_user(token: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    if not token:
        raise HTTPException(401, "Sign in required")
    try:
        result = supabase.auth.get_user(jwt=token.credentials)
    except AuthApiError as exc:
        if exc.status in (400, 401, 403, 404):
            raise HTTPException(401, "Invalid session") from None
        raise HTTPException(503, "Authentication unavailable") from None
    if not result or not result.user:
        raise HTTPException(401, "Invalid session")
    user = result.user
    admin = (user.app_metadata or {}).get("role") == "admin"
    records = (supabase.table("employees").select("id").eq("auth_user_id", str(user.id))
               .eq("status", "Active").limit(1).execute().data)
    if not records and not admin:
        raise HTTPException(403, "Your account is not linked to an active employee. Contact HR.")
    return Principal(admin, records[0]["id"] if records else None)


User = Annotated[Principal, Depends(current_user)]


def require_admin(user: User):
    if not user.admin:
        raise HTTPException(403, "Administrator access required")
    return user


Admin = Annotated[Principal, Depends(require_admin)]
