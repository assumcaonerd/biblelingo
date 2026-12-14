"""Catálogo comum de passagens disponíveis para a Jornada e o Santuário."""

import json
from functools import cache
from pathlib import Path

from pydantic import TypeAdapter

from api.schemas.mastery import Passage

_DATA = Path(__file__).resolve().parents[1] / "data"


@cache
def passages() -> dict[tuple[str, int, int, str], Passage]:
    lessons = TypeAdapter(list[Passage]).validate_json((_DATA / "phase2.json").read_bytes())
    index = {lesson.key: lesson for lesson in lessons}
    if len(index) != len(lessons):
        raise ValueError("O catálogo contém uma passagem duplicada na mesma edição.")
    web = {key[:3] for key in index if key[3] == "web"}
    kjv = {key[:3] for key in index if key[3] == "kjv"}
    if not web or web != kjv:
        raise ValueError("Cada fase precisa das duas edições, WEB e KJV.")
    return index


def journey_sizes() -> tuple[int, ...]:
    # Antes de acrescentar fases ao fim da trilha, registre no manifesto o
    # tamanho publicado anterior. Os índices das estrelas nunca mudam.
    manifest = json.loads((_DATA / "content_manifest.json").read_text(encoding="utf-8"))
    current = sum(key[3] == "web" for key in passages())
    sizes = (*manifest["journey_legacy_sizes"], current)
    if any(type(n) is not int or n <= 0 for n in sizes) or tuple(sorted(set(sizes))) != sizes:
        raise ValueError("Os tamanhos publicados da Jornada devem ser crescentes.")
    return sizes
