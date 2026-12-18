"""Progresso pessoal do jogo, independente das evidências de estudo."""

from datetime import UTC, date, datetime, timedelta
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from api.catalog import journey_sizes

JOURNEY_SIZES = journey_sizes()
MISSIONS = JOURNEY_SIZES[-1]
GUARDIAN_STAGES = 9
RIVER_ROUTES = 3
MAX_DAYS = 365
# Além dos três pares por fase, os jogos de abertura acrescentam termos de
# revisão ao Céu. Reserve em média mais um por fase e 18 para os Guardiões.
MAX_WORDS = 4 * MISSIONS + 18


def _activity_day(value: str) -> str:
    # O dia civil do jogador pode estar à frente do servidor em UTC.
    if date.fromisoformat(value) > datetime.now(UTC).date() + timedelta(days=1):
        raise ValueError("Data de atividade futura.")
    return value


Day = Annotated[str, Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"), AfterValidator(_activity_day)]
Word = Annotated[str, Field(pattern=r"^[a-z]{1,24}$")]
StageScore = Annotated[int, Field(ge=0, le=3)]


class WordReview(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    at: int = Field(ge=1, le=9_999_999_999_999)
    box: int = Field(ge=0, le=5)


class Sky(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    words: dict[Word, WordReview] = Field(max_length=MAX_WORDS)
    charts: dict[Day, Annotated[int, Field(ge=0, le=5)]] = Field(max_length=MAX_DAYS)


class RiverRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    hits: int = Field(ge=0, le=6)
    pearls: int = Field(ge=0, le=18)
    score: int = Field(ge=0, le=10_000)


class Journey(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    stars: list[StageScore] = Field(min_length=JOURNEY_SIZES[0], max_length=MISSIONS)
    best: int = Field(ge=0, le=100_000)
    days: list[Day] = Field(max_length=MAX_DAYS)
    sky: Sky | None = Field(default=None, exclude_if=lambda value: value is None)
    guardians: list[StageScore] = Field(
        default_factory=lambda: [0] * GUARDIAN_STAGES,
        min_length=GUARDIAN_STAGES,
        max_length=GUARDIAN_STAGES,
        exclude_if=lambda scores: not any(scores),
    )
    river: list[RiverRecord] = Field(
        default_factory=lambda: [
            RiverRecord(hits=0, pearls=0, score=0) for _ in range(RIVER_ROUTES)
        ],
        min_length=RIVER_ROUTES,
        max_length=RIVER_ROUTES,
        exclude_if=lambda routes: not any(r.hits or r.pearls or r.score for r in routes),
    )

    @field_validator("stars", "guardians")
    @classmethod
    def contiguous(cls, values: list[int]) -> list[int]:
        if 0 in values and any(values[values.index(0) :]):
            raise ValueError("As missões concluídas precisam ser consecutivas.")
        return values

    @field_validator("stars")
    @classmethod
    def expand_legacy_stars(cls, values: list[int]) -> list[int]:
        # Aplica-se tanto ao POST de um cliente antigo quanto ao JSON já gravado.
        if len(values) not in JOURNEY_SIZES:
            raise ValueError("O número de fases não corresponde a um catálogo publicado.")
        return values + [0] * (MISSIONS - len(values))

    @field_validator("days")
    @classmethod
    def activity_dates(cls, values: list[str]) -> list[str]:
        if len(set(values)) != len(values):
            raise ValueError("Cada dia de atividade deve aparecer apenas uma vez.")
        return sorted(values)
