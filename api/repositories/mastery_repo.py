"""Transações serializadas por usuário. Não persiste gravações nem o texto digitado."""

from datetime import UTC, datetime
from functools import cache
from hashlib import sha256
from pathlib import Path

from pydantic import TypeAdapter

from app.domain.mastery import InvalidPractice, Mastery, assess
from api.database import Row, begin_write, connect, connect_readonly
from api.schemas.mastery import (
    Listening,
    Passage,
    Practice,
    PracticeResult,
    Pronunciation,
    VerseProgress,
)


class EventConflict(ValueError):
    """O identificador já foi usado para outra tentativa."""


@cache
def passages() -> dict[tuple[str, int, int, str], Passage]:
    path = Path(__file__).resolve().parents[2] / "data" / "phase2.json"
    lessons = TypeAdapter(list[Passage]).validate_json(path.read_bytes())
    return {lesson.key: lesson for lesson in lessons}


def _state(row: Row) -> Mastery:
    return Mastery(
        stage=row["stage"],
        review_count=row["review_count"],
        needs_review=bool(row["needs_review"]),
        next_review=datetime.fromisoformat(row["next_review"]) if row["next_review"] else None,
    )


def _progress(row: Row, now: datetime) -> VerseProgress:
    return VerseProgress(**dict(row), due=_state(row).due(now))


_SELECT = """
    SELECT book, chapter, verse, version, stage, review_count, needs_review,
           next_review, updated_at FROM verse_mastery WHERE user_id = ?
"""


def list_mastery(user_id: str) -> list[VerseProgress]:
    now = datetime.now(UTC)
    with connect_readonly() as conn:
        rows = conn.execute(_SELECT + " ORDER BY updated_at", (user_id,)).fetchall()
    return sorted((_progress(row, now) for row in rows), key=lambda p: not p.due)


def practice(user_id: str, event: Practice, *, now: datetime | None = None) -> PracticeResult:
    passage = passages().get(event.key)
    if passage is None:
        raise InvalidPractice("Passagem indisponível nesta edição.")
    fingerprint = sha256(event.model_dump_json().encode()).hexdigest()
    with connect() as conn:
        begin_write(conn, user_id)
        now = now or datetime.now(UTC)
        previous = conn.execute(
            "SELECT fingerprint, result_json FROM mastery_events WHERE user_id=? AND event_id=?",
            (user_id, event.event_id),
        ).fetchone()
        if previous:
            if previous["fingerprint"] != fingerprint:
                raise EventConflict("Este identificador já foi usado para outra tentativa.")
            return PracticeResult.model_validate_json(previous["result_json"]).model_copy(
                update={"already_processed": True}
            )

        key = (user_id, *event.key)
        row = conn.execute(
            _SELECT + " AND book=? AND chapter=? AND verse=? AND version=?", key
        ).fetchone()
        current = _state(row) if row else Mastery()
        evidence = event.evidence
        if isinstance(evidence, Listening):
            value = evidence.coverage
        elif isinstance(evidence, Pronunciation):
            value = evidence.score
        else:
            value = evidence.answer
        correct = assess(
            event.kind, value, options=passage.options, answer=passage.answer, text=passage.text
        )
        state = current.advance(event.kind, correct, now)
        if state == current and row:
            progress = _progress(row, now)
        else:
            conn.execute(
                """
                INSERT INTO verse_mastery
                    (user_id,book,chapter,verse,version,stage,review_count,needs_review,
                     next_review,updated_at)
                VALUES (?,?,?,?,?,?,?,?,?,?)
                ON CONFLICT(user_id,book,chapter,verse,version) DO UPDATE SET
                    stage=excluded.stage, review_count=excluded.review_count,
                    needs_review=excluded.needs_review, next_review=excluded.next_review,
                    updated_at=excluded.updated_at
                """,
                (
                    *key,
                    state.stage,
                    state.review_count,
                    int(state.needs_review),
                    state.next_review.isoformat() if state.next_review else None,
                    now.isoformat(),
                ),
            )
            progress = VerseProgress(
                book=event.book,
                chapter=event.chapter,
                verse=event.verse,
                version=event.version,
                stage=state.stage,
                review_count=state.review_count,
                needs_review=state.needs_review,
                next_review=state.next_review,
                due=state.due(now),
                updated_at=now,
            )
        result = PracticeResult(item=progress, correct=correct)
        conn.execute(
            "INSERT INTO mastery_events (user_id,event_id,fingerprint,result_json) VALUES (?,?,?,?)",
            (user_id, event.event_id, fingerprint, result.model_dump_json()),
        )
        return result
