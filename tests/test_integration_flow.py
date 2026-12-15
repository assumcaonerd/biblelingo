"""Integração: ler → seed → due (leitura) → session → answer → progresso."""

from __future__ import annotations

import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

from api.database import initialize_database
from api.main import app
from api.repositories.review_repo import ReviewRepository


class FullLearningFlowTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "biblelingo.db"
        self.previous_db_path = os.environ.get("BIBLELINGO_DB_PATH")
        os.environ["BIBLELINGO_DB_PATH"] = str(self.db_path)
        initialize_database()
        self.client = TestClient(app)

    def tearDown(self) -> None:
        if self.previous_db_path is None:
            os.environ.pop("BIBLELINGO_DB_PATH", None)
        else:
            os.environ["BIBLELINGO_DB_PATH"] = self.previous_db_path
        self.temp_dir.cleanup()

    def _register(self, email: str) -> dict:
        response = self.client.post(
            "/v1/auth/register",
            json={
                "email": email,
                "password": "secret123",
                "native_language": "pt",
            },
        )
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def _headers(self, token: str) -> dict:
        return {"Authorization": f"Bearer {token}"}

    def test_read_seed_due_session_answer_progress_flow(self) -> None:
        auth = self._register("flow@example.com")
        headers = self._headers(auth["access_token"])

        chapter = self.client.get("/v1/chapters/genesis/1")
        self.assertEqual(chapter.status_code, 200, chapter.text)
        body = chapter.json()
        self.assertTrue(body["complete"])
        self.assertEqual(body["label"], "Gênesis 1")
        self.assertEqual(body["verse_range"], "1-31")
        self.assertEqual([v["verse_number"] for v in body["verses"]], list(range(1, 32)))

        progress0 = self.client.get("/v1/progress", headers=headers).json()
        self.assertEqual(progress0["xp"], 0)

        seed = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )
        self.assertEqual(seed.status_code, 200, seed.text)
        self.assertGreater(seed.json()["words_new"], 0)

        due = self.client.get("/v1/reviews/due?limit=5", headers=headers)
        self.assertEqual(due.status_code, 200)
        self.assertGreaterEqual(due.json()["count"], 1)
        self.assertIn("words", due.json())

        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 5},
            headers=headers,
        )
        self.assertEqual(session.status_code, 200, session.text)
        questions = session.json()["questions"]
        self.assertTrue(questions)
        first = questions[0]
        self.assertNotIn("correct", first)

        correct = self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": first["question_id"],
                "selected": first["options"][0],
                "idempotency_key": f"flow-correct-{first['word']}",
            },
            headers=headers,
        )
        self.assertEqual(correct.status_code, 200, correct.text)
        correct_body = correct.json()
        self.assertFalse(correct_body["already_processed"])

        progress1 = self.client.get("/v1/progress", headers=headers).json()
        self.assertEqual(progress1["xp"], correct_body["xp_awarded"])

        repeated = self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": first["question_id"],
                "selected": first["options"][0],
                "idempotency_key": f"flow-correct-{first['word']}",
            },
            headers=headers,
        )
        self.assertTrue(repeated.json()["already_processed"])
        self.assertEqual(
            self.client.get("/v1/progress", headers=headers).json()["xp"],
            progress1["xp"],
        )

        seed_again = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )
        self.assertEqual(seed_again.json()["words_new"], 0)

    def test_repeated_words_keep_their_original_verse_and_review_schedule(self) -> None:
        auth = self._register("image@example.com")
        headers = self._headers(auth["access_token"])
        user = self.client.get("/v1/me", headers=headers).json()["id"]

        def seed(verse, words, chapter=1):
            response = self.client.post(
                "/v1/vocabulary/seed",
                json={"book": "genesis", "chapter": chapter, "verse_number": verse, "words": words},
                headers=headers,
            )
            self.assertEqual(response.status_code, 200, response.text)
            return response.json()

        translations = {"image": "imagem", "dominion": "domínio", "earth": "terra"}
        self.assertEqual(seed(26, list(translations))["words_new"], len(translations))
        reviews = ReviewRepository()
        today = date.today()
        for streak, days in enumerate((1, 3, 7, 14, 30), start=1):
            questions = reviews.create_session(user_id=user, today=today)["questions"]
            self.assertCountEqual([q["word"] for q in questions], translations)
            due = today + timedelta(days=days)
            for question in questions:
                self.assertEqual(question["origin"], "Genesis 1:26")
                word = question["word"]
                answer = reviews.answer(
                    user_id=user,
                    question_id=question["question_id"],
                    selected=translations[word],
                    idempotency_key=f"review-{word}-{streak}",
                    today=today,
                )
                self.assertEqual(answer["review_streak"], streak)
                self.assertEqual(answer["next_review"], due.isoformat())
            self.assertEqual(seed(27, ["image"])["words_existing"], 1)
            self.assertEqual(seed(28, ["dominion"])["words_existing"], 1)
            for verse in (1, 4, 5, 6):
                self.assertEqual(seed(verse, ["earth"], chapter=2)["words_existing"], 1)
            early = reviews.list_due(user_id=user, today=due - timedelta(days=1))
            self.assertEqual(early["count"], 0)
            self.assertEqual(reviews.list_due(user_id=user, today=due)["count"], len(translations))
            today = due

    def test_two_users_full_flow_remain_isolated(self) -> None:
        alice = self._register("alice-flow@example.com")
        bob = self._register("bob-flow@example.com")
        alice_h = self._headers(alice["access_token"])
        bob_h = self._headers(bob["access_token"])

        self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=alice_h,
        )
        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 1},
            headers=alice_h,
        ).json()
        q = session["questions"][0]

        answer = self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": q["question_id"],
                "selected": q["options"][0],
                "idempotency_key": "alice-only",
            },
            headers=alice_h,
        )
        self.assertEqual(answer.status_code, 200)
        answer_body = answer.json()

        alice_progress = self.client.get("/v1/progress", headers=alice_h).json()
        bob_progress = self.client.get("/v1/progress", headers=bob_h).json()
        self.assertEqual(alice_progress["xp"], answer_body["xp_awarded"])
        self.assertEqual(bob_progress["xp"], 0)


if __name__ == "__main__":
    unittest.main()
