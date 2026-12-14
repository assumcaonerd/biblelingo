"""Sincronização dos recordes pessoais enviados pelos dispositivos do jogador."""

from api.database import Connection, begin_write, connect, connect_readonly
from api.schemas.journey import MAX_DAYS, MISSIONS, Journey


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


def merge_journey(user_id: str, incoming: Journey) -> Journey:
    with connect() as conn:
        # Serializa a primeira gravação também, quando ainda não há uma linha para bloquear.
        begin_write(conn, user_id)
        saved = _read(conn, user_id)
        result = Journey(
            stars=list(map(max, saved.stars, incoming.stars)),
            best=max(saved.best, incoming.best),
            days=sorted(set(saved.days).union(incoming.days))[-MAX_DAYS:],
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
