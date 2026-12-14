"""Contrato do PostgreSQL. Use BIBLELINGO_TEST_POSTGRES_URL para um banco de testes."""

from __future__ import annotations

import os
import tempfile
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

import psycopg
from fastapi.testclient import TestClient
from psycopg import sql

from api.database import connect, connect_readonly, initialize_database
from api.main import app
from api.repositories.review_repo import ReviewRepository
from api.schemas.journey import MISSIONS


class DatabaseSelectionTests(unittest.TestCase):
    def test_railway_requires_postgres_and_never_falls_back_to_a_file(self):
        with tempfile.TemporaryDirectory() as folder:
            db = Path(folder) / "local.db"
            for url in ("", "invalid://example"):
                with (
                    self.subTest(url=url),
                    patch.dict(
                        os.environ,
                        RAILWAY_ENVIRONMENT_ID="test",
                        BIBLELINGO_DB_PATH=str(db),
                        DATABASE_URL=url,
                    ),
                ):
                    for factory in (connect, connect_readonly, initialize_database):
                        with self.assertRaisesRegex(RuntimeError, "DATABASE_URL"):
                            factory()
                    response = TestClient(app).get("/health/ready")
                    self.assertEqual(response.status_code, 503)
                    self.assertEqual(response.json(), {"detail": "service not ready"})
                    self.assertFalse(db.exists())


@unittest.skipUnless(
    os.getenv("BIBLELINGO_TEST_POSTGRES_URL"), "PostgreSQL de teste não configurado"
)
class PostgresTests(unittest.TestCase):
    def setUp(self):
        # Não use o DATABASE_URL normal da aplicação, nem altere tabelas preexistentes.
        url = os.environ["BIBLELINGO_TEST_POSTGRES_URL"]
        schema = f"bl_test_{uuid.uuid4().hex}"
        identifier = sql.Identifier(schema)
        admin = psycopg.connect(url, autocommit=True)
        self.addCleanup(admin.close)
        admin.execute(sql.SQL("CREATE SCHEMA {}").format(identifier))
        self.addCleanup(admin.execute, sql.SQL("DROP SCHEMA {} CASCADE").format(identifier))
        self.enterContext(
            patch.dict(
                os.environ,
                DATABASE_URL=url,
                PGOPTIONS=f"-c search_path={schema}",
                RAILWAY_ENVIRONMENT_ID="test",
            )
        )
        with connect() as conn:
            self.assertEqual(
                conn.execute("SELECT current_schema() AS name").fetchone()["name"], schema
            )
        self.client = self.enterContext(TestClient(app))

    def test_startup_readiness_read_only_and_rollback(self):
        initialize_database()  # Segunda inicialização do mesmo esquema.
        response = self.client.get("/health/ready")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["database"], "postgresql")
        with self.assertRaises(psycopg.errors.ReadOnlySqlTransaction), connect_readonly() as conn:
            conn.execute("INSERT INTO progress (user_id) VALUES (?)", ("readonly",))
        with self.assertRaises(psycopg.errors.UniqueViolation), connect() as conn:
            for _ in range(2):
                conn.execute("INSERT INTO progress (user_id) VALUES (?)", ("duplicate",))
        with connect_readonly() as conn:
            self.assertEqual(conn.execute("SELECT COUNT(*) AS n FROM progress").fetchone()["n"], 0)
            for table in ("verse_mastery", "mastery_events"):
                self.assertIsNotNone(
                    conn.execute("SELECT to_regclass(?) AS t", (table,)).fetchone()["t"]
                )

    def test_concurrent_first_sync_preserves_each_device_record(self):
        register = self.client.post(
            "/v1/auth/register",
            json={"email": "journey@example.com", "password": "secret123"},
        )
        headers = {"Authorization": f"Bearer {register.json()['access_token']}"}

        def sync(index):
            # Conexões de clientes antigos e atuais disputam a primeira gravação.
            stars = [1] * (16 if index % 2 else MISSIONS)
            stars[index] = 3
            if index == 2:
                stars[-1] = 2
            data = {"stars": stars, "days": [f"2024-01-0{index + 1}"], "best": index}
            if index:
                data["guardians"] = [1] * index + [0] * (9 - index)
                data["guardians"][index - 1] = 3
                data["river"] = [
                    {"hits": index, "pearls": 6 - index, "score": 100 if index == 2 else 0},
                    {"hits": 0, "pearls": 0, "score": 0},
                    {"hits": 0, "pearls": index, "score": 0},
                ]
                data["sky"] = {
                    "words": {"day": {"at": index, "box": 4 - index}},
                    "charts": {"2024-01-01": index, data["days"][0]: 0},
                }
            response = self.client.post("/v1/journey", json=data, headers=headers)
            self.assertEqual(response.status_code, 200, response.text)

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(sync, range(4)))
        merged = self.client.get("/v1/journey", headers=headers).json()
        self.assertEqual(merged["stars"], [3] * 4 + [1] * (MISSIONS - 5) + [2])
        self.assertEqual(merged["days"], [f"2024-01-0{i}" for i in range(1, 5)])
        self.assertEqual(merged["best"], 3)
        self.assertEqual(merged["guardians"], [3, 3, 3] + [0] * 6)
        self.assertEqual(
            merged["river"],
            [
                {"hits": 3, "pearls": 5, "score": 100},
                {"hits": 0, "pearls": 0, "score": 0},
                {"hits": 0, "pearls": 3, "score": 0},
            ],
        )
        self.assertEqual(merged["sky"]["words"], {"day": {"at": 3, "box": 1}})
        self.assertEqual(
            merged["sky"]["charts"],
            {"2024-01-01": 3, "2024-01-02": 0, "2024-01-03": 0, "2024-01-04": 0},
        )

    def test_auth_and_concurrent_reviews_remain_isolated(self):
        user = {"email": "study@example.com", "password": "secret123"}
        client = self.client
        first = client.post("/v1/auth/register", json=user)
        self.assertEqual(first.status_code, 201)
        self.assertEqual(client.post("/v1/auth/register", json=user).status_code, 409)
        session = client.post("/v1/auth/login", json=user).json()
        auth = {"Authorization": f"Bearer {session['access_token']}"}
        user_id = client.get("/v1/me", headers=auth).json()["id"]
        listening = {
            "book": "psalms",
            "chapter": 23,
            "verse": 1,
            "version": "web",
            "kind": "listen",
            "evidence": {"coverage": 1},
            "event_id": "test-123456",
        }
        for repeated in (False, True):
            saved = client.post("/v1/mastery", json=listening, headers=auth)
            self.assertEqual(saved.status_code, 200, saved.text)
            self.assertEqual(saved.json()["already_processed"], repeated)
        progress = client.get("/v1/mastery", headers=auth).json()["items"]
        self.assertEqual([item["stage"] for item in progress], ["heard"])
        selected = {"book": "psalms", "chapter": 23, "verse_number": 1, "words": ["shepherd"]}
        seed = client.post("/v1/vocabulary/seed", json=selected, headers=auth)
        self.assertEqual(seed.json()["words_new"], 1)
        due = client.get("/v1/reviews/due", headers=auth).json()
        self.assertEqual(due["words"][0]["origin"], "Psalms 23:1")

        def issue(_):
            session = ReviewRepository().create_session(user_id=user_id)
            return session["questions"][0]["question_id"]

        def answer(qid):
            result = ReviewRepository().answer(
                user_id=user_id,
                question_id=qid,
                selected="pastor",
                idempotency_key="same-user-same-event",
            )
            return result["already_processed"]

        with ThreadPoolExecutor(max_workers=4) as pool:
            ids = list(pool.map(issue, range(4)))
            self.assertEqual(len(set(ids)), 1)
            self.assertEqual(sorted(pool.map(answer, ids)), [False, True, True, True])

        dashboard = client.get("/v1/dashboard", headers=auth).json()
        self.assertEqual(dashboard["progress"]["xp"], 10)
        self.assertEqual(dashboard["vocabulary"]["total_reviews"], 1)

        user["email"] = "other@example.com"
        other = client.post("/v1/auth/register", json=user).json()
        other_auth = {"Authorization": f"Bearer {other['access_token']}"}
        self.assertEqual(client.get("/v1/mastery", headers=other_auth).json()["items"], [])
        self.assertEqual(client.get("/v1/reviews/due", headers=other_auth).json()["count"], 0)
        self.assertEqual(client.get("/v1/progress", headers=other_auth).json()["xp"], 0)
