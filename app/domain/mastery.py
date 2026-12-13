"""Maestria por versículo e edição, sem vínculo com XP ou armazenamento."""

from dataclasses import dataclass, replace
from datetime import datetime, timedelta
import re
from typing import Literal

Stage = Literal["new", "heard", "understood", "pronounced", "memorized"]
Kind = Literal["listen", "understand", "pronounce", "recall"]

STAGES: tuple[Stage, ...] = ("new", "heard", "understood", "pronounced", "memorized")
CHALLENGES: tuple[Kind, ...] = ("listen", "understand", "pronounce", "recall")
# Primeiro teste sem pistas depois de 24 h. Novos intervalos após cada recuperação.
REVIEW_DAYS = (1, 3, 7, 14, 30)


class InvalidPractice(ValueError):
    """A tentativa não pode ser aplicada a esta etapa."""


@dataclass(frozen=True)
class Mastery:
    stage: Stage = "new"
    review_count: int = 0
    needs_review: bool = False
    next_review: datetime | None = None

    def due(self, now: datetime) -> bool:
        return self.needs_review or (self.next_review is not None and self.next_review <= now)

    def advance(self, kind: Kind, correct: bool, now: datetime) -> "Mastery":
        """Repetir uma etapa já cumprida não afeta a revisão que está em curso."""
        step = CHALLENGES.index(kind)
        required = min(STAGES.index(self.stage), len(CHALLENGES) - 1)
        if step < required:
            return self
        if step > required:
            raise InvalidPractice("Conclua a etapa anterior primeiro.")
        if kind == "recall" and not self.due(now):
            raise InvalidPractice("A revisão de memória ainda não venceu.")
        if not correct:
            # O Altar oferece nova tentativa sem remover uma etapa conquistada.
            return replace(self, needs_review=True, review_count=0)

        count = self.review_count + 1 if kind == "recall" else 0
        next_review = None
        if kind in {"pronounce", "recall"}:
            days = REVIEW_DAYS[min(count, len(REVIEW_DAYS) - 1)]
            next_review = now + timedelta(days=days)
        return Mastery(stage=STAGES[step + 1], review_count=count, next_review=next_review)


def matches_verse(answer: str, verse: str) -> bool:
    """Tolerar pontuação e caixa, mas exigir todas as palavras em ordem."""

    def tokens(text: str) -> list[str]:
        return re.findall(r"\w+", text.casefold().replace("’", "").replace("'", ""))

    return tokens(answer) == tokens(verse)


def assess(
    kind: Kind,
    evidence: float | str,
    *,
    options: list[str],
    answer: str,
    text: str,
) -> bool:
    """A cobertura e a nota oral são medidas no cliente. Nenhum áudio chega à API."""
    if kind == "listen":
        return float(evidence) >= 0.9
    if kind == "pronounce":
        return float(evidence) >= 70
    if kind == "understand":
        if evidence not in options:
            raise InvalidPractice("Selecione uma alternativa desta passagem.")
        return evidence == answer
    return matches_verse(str(evidence), text)
