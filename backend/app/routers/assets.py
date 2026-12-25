from uuid import UUID
from fastapi import APIRouter

from app.auth import Admin, User
from app.common import changes, first, scoped
from app.db import supabase
from app.models.assets import AssetCreate, AssetResponse, AssetUpdate

router = APIRouter(prefix="/assets", tags=["Assets"])


@router.get("/", response_model=list[AssetResponse])
def assets(user: User):
    return scoped("assets", user, column="assigned_to").order("name").execute().data


@router.post("/", response_model=AssetResponse, status_code=201)
def create(asset: AssetCreate, user: Admin):
    return first(supabase.table("assets").insert(asset.model_dump(mode="json")).execute())


@router.put("/{asset_id}", response_model=AssetResponse)
def update(asset_id: UUID | int, asset: AssetUpdate, user: Admin):
    return first(supabase.table("assets").update(changes(asset)).eq("id", str(asset_id)).execute())


@router.delete("/{asset_id}", status_code=204)
def remove(asset_id: UUID | int, user: Admin):
    first(supabase.table("assets").delete().eq("id", str(asset_id)).execute())
