"""Infraestrutura SQLite e PostgreSQL compartilhada pela API do BibleLingo."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path
from typing import Any

import psycopg
from psycopg.rows import dict_row


DEFAULT_USER_ID = "default"
DEFAULT_DATABASE_PATH = Path("data/biblelingo.db")


SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    native_language TEXT NOT NULL DEFAULT 'pt',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS progress (
    user_id TEXT PRIMARY KEY,
    xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_activity_date TEXT
);

CREATE TABLE IF NOT EXISTS game_journey (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    snapshot_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vocabulary (
    user_id TEXT NOT NULL,
    word TEXT NOT NULL,
    origin TEXT NOT NULL DEFAULT 'API',
    context TEXT NOT NULL DEFAULT '',
    added TEXT NOT NULL,
    reviews INTEGER NOT NULL DEFAULT 0,
    correct_reviews INTEGER NOT NULL DEFAULT 0,
    incorrect_reviews INTEGER NOT NULL DEFAULT 0,
    review_streak INTEGER NOT NULL DEFAULT 0,
    last_reviewed TEXT,
    next_review TEXT NOT NULL,
    PRIMARY KEY (user_id, word)
);

CREATE TABLE IF NOT EXISTS review_events (
    user_id TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    word TEXT NOT NULL,
    selected TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
    xp_awarded INTEGER NOT NULL DEFAULT 0,
    next_review TEXT NOT NULL,
    review_streak INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    question_id TEXT,
    PRIMARY KEY (user_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS study_questions (
    question_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    word TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    options_json TEXT NOT NULL,
    context TEXT NOT NULL DEFAULT '',
    origin TEXT NOT NULL DEFAULT '',
    native_lang TEXT NOT NULL DEFAULT 'pt',
    answered INTEGER NOT NULL DEFAULT 0 CHECK (answered IN (0, 1)),
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_study_questions_user
    ON study_questions (user_id, answered);

CREATE TABLE IF NOT EXISTS verse_mastery (
    user_id TEXT NOT NULL,
    book TEXT NOT NULL,
    chapter INTEGER NOT NULL,
    verse INTEGER NOT NULL,
    version TEXT NOT NULL,
    stage TEXT NOT NULL,
    review_count INTEGER NOT NULL,
    needs_review INTEGER NOT NULL,
    next_review TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, book, chapter, verse, version)
);

CREATE TABLE IF NOT EXISTS mastery_events (
    user_id TEXT NOT NULL,
    event_id TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    result_json TEXT NOT NULL,
    PRIMARY KEY (user_id, event_id)
);
"""


class PostgresConnection(psycopg.Connection):
    """Aceita os mesmos marcadores dos repositórios. Valores nunca entram no SQL."""

    def execute(self, query, params=None, **kwargs):
        # As consultas parametrizadas são fixas e reservam "?" para parâmetros.
        if isinstance(query, str) and params is not None:
            query = query.replace("?", "%s")
        return super().execute(query, params, **kwargs)


Connection = sqlite3.Connection | PostgresConnection
Row = sqlite3.Row | dict[str, Any]


def _postgres_url() -> str | None:
    url = os.getenv("DATABASE_URL", "").strip()
    if url:
        if not url.startswith(("postgres://", "postgresql://")):
            raise RuntimeError("DATABASE_URL deve ser uma URL do PostgreSQL")
        return url
    if (os.getenv("RAILWAY_ENVIRONMENT_ID") or os.getenv("RAILWAY_PROJECT_ID")
            or os.getenv("BIBLELINGO_REQUIRE_POSTGRES") == "1"):
        raise RuntimeError("DATABASE_URL obrigatória para usar PostgreSQL")
    return None


def begin_write(connection: Connection, user_id: str) -> None:
    """Serializa leituras seguidas de atualização, inclusive antes do primeiro INSERT."""
    if isinstance(connection, PostgresConnection):
        # O primeiro comando abre a transação. O lock é liberado no commit/rollback.
        connection.execute("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))", (user_id,))
    else:
        connection.execute("BEGIN IMMEDIATE")


def database_path(path: str | Path | None = None) -> Path:
    """Resolve o banco explicitamente ou pela variável de ambiente."""
    if path is not None:
        return Path(path)
    if _postgres_url():
        raise RuntimeError("O backup de arquivo SQLite não se aplica ao PostgreSQL")
    return Path(os.getenv("BIBLELINGO_DB_PATH", str(DEFAULT_DATABASE_PATH)))


def connect(path: str | Path | None = None) -> Connection:
    """O caminho explícito é reservado para arquivos SQLite locais."""
    if path is None and (url := _postgres_url()):
        return PostgresConnection.connect(url, row_factory=dict_row, connect_timeout=5)
    resolved = database_path(path)
    resolved.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(
        resolved,
        timeout=30,
        isolation_level=None,
        check_same_thread=False,
    )
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA journal_mode = WAL")
    connection.execute("PRAGMA busy_timeout = 5000")
    return connection


def connect_readonly(path: str | Path | None = None) -> Connection:
    """Conexão somente leitura (sem migração WAL forçada na abertura)."""
    if path is None and (url := _postgres_url()):
        connection = PostgresConnection.connect(url, row_factory=dict_row, connect_timeout=5)
        connection.read_only = True
        return connection
    resolved = database_path(path)
    if not resolved.exists():
        # Cria arquivo vazio via conexão normal para path inexistente em dev/test
        initialize_database(resolved)
    uri = f"file:{resolved.resolve().as_posix()}?mode=ro"
    connection = sqlite3.connect(
        uri,
        uri=True,
        timeout=30,
        isolation_level=None,
        check_same_thread=False,
    )
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA query_only = ON")
    connection.execute("PRAGMA busy_timeout = 5000")
    return connection


def initialize_database(path: str | Path | None = None) -> None:
    """Cria as tabelas caso ainda não existam e aplica migrações leves."""
    with connect(path) as connection:
        if isinstance(connection, PostgresConnection):
            # Evita corrida entre réplicas na criação de tabelas e índices.
            connection.execute("SELECT pg_advisory_xact_lock(19302, 1)")
            connection.execute(SCHEMA)
            connection.execute("ALTER TABLE review_events ADD COLUMN IF NOT EXISTS question_id TEXT")
            return
        connection.executescript(SCHEMA)
        _migrate_review_events_question_id(connection)


def _migrate_review_events_question_id(connection: sqlite3.Connection) -> None:
    cols = {
        row[1]
        for row in connection.execute("PRAGMA table_info(review_events)").fetchall()
    }
    if "question_id" not in cols:
        connection.execute("ALTER TABLE review_events ADD COLUMN question_id TEXT")
