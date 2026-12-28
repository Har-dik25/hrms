import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from postgrest.exceptions import APIError

from app.auth import User
from app.common import now
from app.config import settings
from app.db import supabase
from app.routers import (assets, attendance, dashboard, employees, finance, leave,
                         payroll, performance, recruitment, training)

logger = logging.getLogger(__name__)
app = FastAPI(title="HRMS API", version="2.0.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.ALLOWED_ORIGINS,
                   allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
                   allow_headers=["Authorization", "Content-Type"])


@app.exception_handler(Exception)
async def unexpected(request: Request, exc: Exception):
    logger.error("Request failed: %s %s", request.method, type(exc).__name__)
    return JSONResponse({"detail": "Unable to complete the request"}, status_code=500)


@app.exception_handler(APIError)
async def database_error(request: Request, exc: APIError):
    if exc.code in ("23505", "23503", "23P01"):
        return JSONResponse({"detail": "A record already exists or is in use"}, status_code=409)
    if exc.code in ("23502", "23514", "22P02"):
        return JSONResponse({"detail": "Invalid record values"}, status_code=422)
    return await unexpected(request, exc)


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/api/ready")
def ready():
    try:
        supabase.table("employees").select("id,auth_user_id", head=True).limit(1).execute()
    except Exception:
        raise HTTPException(503, "Database unavailable") from None
    return {"status": "ready"}


@app.get("/api/session")
def session(user: User):
    return {"admin": user.admin, "employee_id": user.employee_id, "today": now().date(),
            "timezone": settings.HR_TIMEZONE}


for module in (employees, attendance, leave, dashboard, recruitment, performance,
               finance, payroll, assets, training):
    app.include_router(module.router, prefix="/api")


# Serve only the built bundle. Unknown API routes must never fall through to HTML.
dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (dist / "index.html").is_file():
    app.mount("/assets", StaticFiles(directory=dist / "assets"))

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path.split("/")[0] == "api":
            raise HTTPException(404, "Route not found")
        return FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache"})
