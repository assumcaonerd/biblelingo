"""Progresso pessoal do jogo, independente das evidências de estudo."""

from datetime import UTC, date, datetime, timedelta
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator

MISSIONS = 16
MAX_DAYS = 365


class Journey(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    stars: list[Annotated[int, Field(ge=0, le=3)]] = Field(min_length=MISSIONS, max_length=MISSIONS)
    best: int = Field(ge=0, le=100_000)
    days: list[Annotated[str, Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")]] = Field(
        max_length=MAX_DAYS
    )

    @field_validator("stars")
    @classmethod
    def contiguous(cls, values: list[int]) -> list[int]:
        if 0 in values and any(values[values.index(0) :]):
            raise ValueError("As missões concluídas precisam ser consecutivas.")
        return values

    @field_validator("days")
    @classmethod
    def activity_dates(cls, values: list[str]) -> list[str]:
        if len(set(values)) != len(values):
            raise ValueError("Cada dia de atividade deve aparecer apenas uma vez.")
        # O dia civil do jogador pode estar à frente do servidor em UTC.
        latest = datetime.now(UTC).date() + timedelta(days=1)
        if any(date.fromisoformat(day) > latest for day in values):
            raise ValueError("Data de atividade futura.")
        return sorted(values)
