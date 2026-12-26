"""Contrato do PostgreSQL. Use BIBLELINGO_TEST_POSTGRES_URL para um banco de testes."""

from __future__ import annotations

import json
import os
import tempfile
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch

import psycopg
from fastapi.testclient import TestClient
from psycopg import sql

from api.catalog import passages
from api.database import connect, connect_readonly, initialize_database
from api.main import app
from api.repositories.review_repo import ReviewRepository
from api.schemas.journey import JOURNEY_SIZES, MISSIONS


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
            stars = [1] * JOURNEY_SIZES[index]
            stars[index] = 3
            if len(stars) == MISSIONS:
                stars[-1] = 2
            data = {"stars": stars, "days": [f"2024-01-{index + 1:02d}"], "best": index}
            # Os cinco primeiros avanços já cobrem os limites de cartas e revisões.
            if 1 <= index <= 5:
                data["guardians"] = [1] * index + [0] * (9 - index)
                data["guardians"][index - 1] = 3
                data["river"] = [
                    {"hits": index, "pearls": 6 - index, "score": 100 if index == 2 else 0},
                    {"hits": 0, "pearls": 0, "score": 0},
                    {"hits": 0, "pearls": index, "score": 0},
                ]
                data["sky"] = {
                    "words": {"day": {"at": index, "box": 5 - index}},
                    "charts": {"2024-01-01": index, data["days"][0]: 0},
                }
            response = self.client.post("/v1/journey", json=data, headers=headers)
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(len(response.json()["stars"]), MISSIONS)

        devices = len(JOURNEY_SIZES)
        with ThreadPoolExecutor(max_workers=devices) as pool:
            list(pool.map(sync, range(devices)))
        merged = self.client.get("/v1/journey", headers=headers).json()
        self.assertEqual(merged["stars"], [3] * devices + [1] * (MISSIONS - devices - 1) + [2])
        self.assertEqual(merged["days"], [f"2024-01-{i:02d}" for i in range(1, devices + 1)])
        self.assertEqual(merged["best"], devices - 1)
        self.assertEqual(merged["guardians"], [3] * 5 + [0] * 4)
        self.assertEqual(
            merged["river"],
            [
                {"hits": 5, "pearls": 5, "score": 100},
                {"hits": 0, "pearls": 0, "score": 0},
                {"hits": 0, "pearls": 5, "score": 0},
            ],
        )
        self.assertEqual(merged["sky"]["words"], {"day": {"at": 5, "box": 0}})
        self.assertEqual(
            merged["sky"]["charts"],
            {
                "2024-01-01": 5,
                "2024-01-02": 0,
                "2024-01-03": 0,
                "2024-01-04": 0,
                "2024-01-05": 0,
                "2024-01-06": 0,
            },
        )

    def test_legacy_accounts_retain_new_stars_and_reviews_after_delayed_sync(self):
        for width, word in (
            (16, "third"),
            (19, "lights"),
            (22, "fourth"),
            (25, "fifth"),
            (29, "creeps"),
            (31, "subdue"),
            (34, "sixth"),
            (37, "seventh"),
            (40, "breath"),
            (44, "delight"),
            (47, "chaff"),
            (50, "refuge"),
            (54, "noonday"),
        ):
            with self.subTest(width=width):
                self._check_delayed_sync(width, word)

    def _check_delayed_sync(self, width, word):
        register = self.client.post(
            "/v1/auth/register",
            json={"email": f"legacy-{width}@example.com", "password": "secret123"},
        )
        headers = {"Authorization": f"Bearer {register.json()['access_token']}"}
        user_id = self.client.get("/v1/me", headers=headers).json()["id"]
        old = {
            "stars": [2] * width,
            "days": ["2024-01-01"],
            "best": 897,
            "sky": {"words": {"light": {"at": 11, "box": 4}}, "charts": {}},
            "guardians": [3, 2, 1] + [0] * 6,
            "river": [{"hits": 5, "pearls": 10, "score": 800}] * 3,
        }
        # A numeração dos versículos recomeça em cada capítulo.
        trail = [key for key in passages() if key[3] == "kjv"]
        last_passage = trail[width - 1]
        last_review = datetime(2026, 1, 2, tzinfo=UTC)
        next_review = last_review + timedelta(days=14)
        with connect() as conn:
            conn.execute(
                "INSERT INTO game_journey (user_id, snapshot_json) VALUES (?, ?)",
                (user_id, json.dumps(old)),
            )
            conn.execute(
                """INSERT INTO verse_mastery
                   (user_id, book, chapter, verse, version, stage, review_count,
                    needs_review, next_review, updated_at)
                   VALUES (?, ?, ?, ?, ?, 'memorized', 3, 0, ?, ?)""",
                (user_id, *last_passage, next_review.isoformat(), last_review.isoformat()),
            )
        url = "/v1/journey"
        expanded = self.client.get(url, headers=headers).json()
        self.assertEqual(expanded, dict(old, stars=old["stars"] + [0] * (MISSIONS - width)))
        next_width = JOURNEY_SIZES[JOURNEY_SIZES.index(width) + 1]
        earned = [1 + (i + 1) % 3 for i in range(next_width - width)]
        updated = {
            "stars": [1] * width + earned + [0] * (MISSIONS - next_width),
            "days": ["2024-01-02"],
            "best": 101,
            "sky": {
                "words": {"light": {"at": 13, "box": 0}, word: {"at": 14, "box": 1}},
                "charts": {},
            },
        }
        result = self.client.post(url, headers=headers, json=updated)
        self.assertEqual(result.status_code, 200, result.text)
        merged = dict(
            updated,
            stars=old["stars"] + updated["stars"][width:],
            best=old["best"],
            days=old["days"] + updated["days"],
            guardians=old["guardians"],
            river=old["river"],
        )
        self.assertEqual(result.json(), merged)
        delayed = dict(old, stars=[2] * (width - 1) + [3])
        expected = dict(merged, stars=delayed["stars"] + updated["stars"][width:])
        self.assertEqual(self.client.post(url, headers=headers, json=delayed).json(), expected)
        self.assertEqual(self.client.get(url, headers=headers).json(), expected)
        (mastery,) = self.client.get("/v1/mastery", headers=headers).json()["items"]
        self.assertEqual(
            tuple(mastery[k] for k in ("book", "chapter", "verse", "version")), last_passage
        )
        self.assertEqual((mastery["stage"], mastery["review_count"]), ("memorized", 3))
        self.assertEqual(datetime.fromisoformat(mastery["next_review"]), next_review)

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
