"""Sincronização dos recordes pessoais enviados pelos dispositivos do jogador."""

from api.database import Connection, begin_write, connect, connect_readonly
from api.schemas.journey import MAX_DAYS, MAX_WORDS, MISSIONS, Journey, RiverRecord, Sky


def _read(conn: Connection, user_id: str) -> Journey:
    row = conn.execute(
        "SELECT snapshot_json FROM game_journey WHERE user_id = ?", (user_id,)
    ).fetchone()
    if row is None:
        return Journey(stars=[0] * MISSIONS, best=0, days=[])
    return Journey.model_validate_json(row["snapshot_json"])


def load_journey(user_id: str) -> Journey:
    with connect_readonly() as conn:
        return _read(conn, user_id)


def _merge_sky(saved: Sky | None, incoming: Sky | None) -> Sky | None:
    if incoming is None or not (incoming.words or incoming.charts):
        return saved
    words = saved.words.copy() if saved else {}
    for word, review in incoming.words.items():
        old = words.get(word)
        # A última tentativa pode exigir mais prática, mesmo com um nível anterior maior.
        if old is None or (review.at, -review.box) > (old.at, -old.box):
            words[word] = review
    if len(words) > MAX_WORDS:
        latest = sorted(words, key=lambda w: (-words[w].at, w))[:MAX_WORDS]
        words = {word: words[word] for word in latest}

    charts = saved.charts.copy() if saved else {}
    for day, score in incoming.charts.items():
        charts[day] = max(charts.get(day, 0), score)
    return Sky(words=words, charts={day: charts[day] for day in sorted(charts)[-MAX_DAYS:]})


def merge_journey(user_id: str, incoming: Journey) -> Journey:
    with connect() as conn:
        # Serializa a primeira gravação também, quando ainda não há uma linha para bloquear.
        begin_write(conn, user_id)
        saved = _read(conn, user_id)
        result = Journey(
            stars=[max(a, b) for a, b in zip(saved.stars, incoming.stars, strict=True)],
            best=max(saved.best, incoming.best),
            days=sorted(set(saved.days).union(incoming.days))[-MAX_DAYS:],
            sky=_merge_sky(saved.sky, incoming.sky),
            guardians=list(map(max, saved.guardians, incoming.guardians)),
            river=[
                RiverRecord(
                    hits=max(old.hits, new.hits),
                    pearls=max(old.pearls, new.pearls),
                    score=max(old.score, new.score),
                )
                for old, new in zip(saved.river, incoming.river, strict=True)
            ],
        )
        if result != saved:
            conn.execute(
                """
                INSERT INTO game_journey (user_id, snapshot_json) VALUES (?, ?)
                ON CONFLICT(user_id) DO UPDATE SET snapshot_json = excluded.snapshot_json
                """,
                (user_id, result.model_dump_json()),
            )
        return result
