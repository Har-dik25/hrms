from uuid import UUID
from fastapi import APIRouter, Depends

from app.auth import require_admin
from app.common import changes, first
from app.db import supabase
from app.models.recruitment import Candidate, CandidateCreate, CandidateUpdate

router = APIRouter(prefix="/recruitment", tags=["Recruitment"], dependencies=[Depends(require_admin)])


@router.get("/candidates", response_model=list[Candidate])
def candidates():
    return supabase.table("candidates").select("*").order("created_at", desc=True).execute().data


@router.post("/candidates", response_model=Candidate, status_code=201)
def create(candidate: CandidateCreate):
    return first(supabase.table("candidates").insert(candidate.model_dump(mode="json")).execute())


@router.put("/candidates/{candidate_id}", response_model=Candidate)
def update(candidate_id: UUID, candidate: CandidateUpdate):
    return first(supabase.table("candidates").update(changes(candidate)).eq("id", str(candidate_id)).execute())


@router.delete("/candidates/{candidate_id}", status_code=204)
def remove(candidate_id: UUID):
    first(supabase.table("candidates").delete().eq("id", str(candidate_id)).execute())
