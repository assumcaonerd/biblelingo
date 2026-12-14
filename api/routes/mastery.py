"""Lições de estudo livre e progresso pessoal do Santuário."""

from fastapi import APIRouter, Depends, HTTPException

from api.catalog import passages
from api.dependencies import get_user_id
from api.repositories.mastery_repo import EventConflict, list_mastery, practice
from api.schemas.mastery import LessonsResponse, MasteryResponse, Practice, PracticeResult
from app.domain.mastery import InvalidPractice

router = APIRouter()


@router.get("/mastery/lessons")
def lessons() -> LessonsResponse:
    """Cartões de autoestudo, incluindo gabarito para visitantes. Não concedem XP."""
    return LessonsResponse(items=list(passages().values()))


@router.get("/mastery")
def mastery(user_id: str = Depends(get_user_id)) -> MasteryResponse:
    return MasteryResponse(items=list_mastery(user_id))


@router.post("/mastery")
def record_practice(event: Practice, user_id: str = Depends(get_user_id)) -> PracticeResult:
    try:
        return practice(user_id, event)
    except EventConflict as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except InvalidPractice as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
