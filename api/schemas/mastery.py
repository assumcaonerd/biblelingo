"""Contratos de maestria por versículo para o Santuário."""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.domain.mastery import Stage


class VerseKey(BaseModel):
    model_config = ConfigDict(extra="forbid")
    book: Literal["psalms", "genesis"]
    chapter: int = Field(strict=True, ge=1, le=150)
    verse: int = Field(strict=True, ge=1, le=176)
    version: Literal["web", "kjv"]

    @property
    def key(self) -> tuple[str, int, int, str]:
        return self.book, self.chapter, self.verse, self.version


class Lesson(VerseKey):
    question: str
    options: list[str]
    answer: str


class Passage(Lesson):
    text: str


class LessonsResponse(BaseModel):
    items: list[Lesson]


class Event(VerseKey):
    event_id: str = Field(min_length=8, max_length=128, pattern=r"^[a-zA-Z0-9._:-]+$")


class Listening(BaseModel):
    model_config = ConfigDict(extra="forbid")
    coverage: float = Field(ge=0, le=1, strict=True)


class Pronunciation(BaseModel):
    model_config = ConfigDict(extra="forbid")
    score: float = Field(ge=0, le=100, strict=True)


class Answer(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    answer: str = Field(min_length=1, max_length=512)


class ListenEvent(Event):
    kind: Literal["listen"]
    evidence: Listening


class PronounceEvent(Event):
    kind: Literal["pronounce"]
    evidence: Pronunciation


class AnswerEvent(Event):
    kind: Literal["understand", "recall"]
    evidence: Answer


Practice = Annotated[ListenEvent | PronounceEvent | AnswerEvent, Field(discriminator="kind")]


class VerseProgress(VerseKey):
    stage: Stage
    review_count: int
    needs_review: bool
    next_review: datetime | None
    due: bool
    updated_at: datetime


class MasteryResponse(BaseModel):
    items: list[VerseProgress]


class PracticeResult(BaseModel):
    item: VerseProgress
    correct: bool
    already_processed: bool = False
