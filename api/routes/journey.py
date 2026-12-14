"""Recordes pessoais do jogo. O cliente não concede XP de estudo nem maestria."""

from fastapi import APIRouter, Depends

from api.dependencies import get_user_id
from api.repositories.journey_repo import load_journey, merge_journey
from api.schemas.journey import Journey

router = APIRouter()


@router.get("/journey")
def journey(user_id: str = Depends(get_user_id)) -> Journey:
    return load_journey(user_id)


@router.post("/journey")
def sync_journey(snapshot: Journey, user_id: str = Depends(get_user_id)) -> Journey:
    return merge_journey(user_id, snapshot)
