"""Health checks públicos da API."""

from __future__ import annotations

import sqlite3

import psycopg

from fastapi import APIRouter, HTTPException

from api.config import validate_runtime_config
from api.database import PostgresConnection, connect_readonly

router = APIRouter()


@router.get("/health")
def health():
    """Liveness simples, útil para saber se o processo responde."""
    return {"status": "ok", "service": "biblelingo"}


@router.get("/health/ready")
def readiness():
    """Readiness sem dados sensíveis: configuração válida e banco acessível."""
    try:
        config = validate_runtime_config()
        with connect_readonly() as connection:
            connection.execute("SELECT id FROM users LIMIT 1").fetchone()
            engine = "postgresql" if isinstance(connection, PostgresConnection) else "sqlite"
    except (RuntimeError, ValueError, sqlite3.Error, psycopg.Error) as exc:
        raise HTTPException(status_code=503, detail="service not ready") from exc

    return {
        "status": "ready",
        "service": "biblelingo",
        "environment": config.environment,
        "database": engine,
    }
