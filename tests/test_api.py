import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from api.database import initialize_database
from api.main import app


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "biblelingo.db"
        self.previous_db_path = os.environ.get("BIBLELINGO_DB_PATH")
        os.environ["BIBLELINGO_DB_PATH"] = str(self.db_path)
        initialize_database()
        self.client = TestClient(app)

    def tearDown(self):
        if self.previous_db_path is None:
            os.environ.pop("BIBLELINGO_DB_PATH", None)
        else:
            os.environ["BIBLELINGO_DB_PATH"] = self.previous_db_path
        self.temp_dir.cleanup()

    def _register(self, email: str, password: str = "secret123", native: str = "pt") -> dict:
        response = self.client.post(
            "/v1/auth/register",
            json={"email": email, "password": password, "native_language": native},
        )
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def _auth_header(self, token: str) -> dict:
        return {"Authorization": f"Bearer {token}"}

    def test_health_is_public(self):
        health = self.client.get("/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

    def test_progress_requires_auth(self):
        response = self.client.get("/v1/progress")
        self.assertEqual(response.status_code, 401)

    def test_register_login_and_me(self):
        created = self._register("alice@example.com")
        self.assertIn("access_token", created)

        login = self.client.post(
            "/v1/auth/login",
            json={"email": "alice@example.com", "password": "secret123"},
        )
        self.assertEqual(login.status_code, 200)
        token = login.json()["access_token"]

        me = self.client.get("/v1/me", headers=self._auth_header(token))
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["email"], "alice@example.com")

    def test_duplicate_email_is_rejected(self):
        self._register("dup@example.com")
        second = self.client.post(
            "/v1/auth/register",
            json={"email": "dup@example.com", "password": "secret123"},
        )
        self.assertEqual(second.status_code, 409)

    def test_seed_chapter_is_idempotent(self):
        auth = self._register("seed@example.com")
        headers = self._auth_header(auth["access_token"])

        first = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )
        second = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )

        self.assertEqual(first.status_code, 200, first.text)
        self.assertEqual(second.status_code, 200, second.text)
        self.assertGreater(first.json()["words_new"], 0)
        self.assertEqual(second.json()["words_new"], 0)

        due = self.client.get("/v1/reviews/due?limit=5", headers=headers)
        self.assertEqual(due.status_code, 200)
        self.assertGreaterEqual(due.json()["count"], 1)
        self.assertIn("words", due.json())

    def test_psalms23_content_and_seed(self):
        chapter = self.client.get("/v1/chapters/psalms/23")
        self.assertEqual(chapter.status_code, 200, chapter.text)
        body = chapter.json()
        self.assertEqual(body["book"], "psalms")
        self.assertEqual(len(body["verses"]), 6)

        auth = self._register("psalms@example.com")
        headers = self._auth_header(auth["access_token"])
        seeded = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "psalms", "chapter": 23},
            headers=headers,
        )
        self.assertEqual(seeded.status_code, 200, seeded.text)

    def test_psalm_one_preserves_context_across_psalms_and_normalizes_apostrophes(self):
        headers = self._auth_header(self._register("tree@example.com")["access_token"])
        chapter = self.client.get("/v1/chapters/psalms/1")
        self.assertEqual(chapter.status_code, 200, chapter.text)
        body = chapter.json()
        self.assertEqual((body["book"], body["chapter"]), ("psalms", 1))
        self.assertEqual(body["verse_range"], "1-6")
        self.assertTrue(body["complete"])
        self.assertEqual([v["verse_number"] for v in body["verses"]], [1, 2, 3, 4, 5, 6])

        def seed(chapter, verse, words):
            return self.client.post(
                "/v1/vocabulary/seed",
                json={"book": "psalms", "chapter": chapter, "verse_number": verse, "words": words},
                headers=headers,
            )

        # As palavras salvas precisam pertencer ao Salmo e ao texto WEB escolhidos.
        for ch, verse, word in (
            (23, 1, "counsel"), (1, 1, "shepherd"), (1, 1, "walketh"),
            (1, 2, "meditate"), (1, 3, "rivers"),
            (1, 4, "driveth"), (1, 5, "ungodly"), (1, 6, "knoweth"),
            (1, 4, "judgment"), (23, 4, "chaff"),
        ):
            self.assertEqual(seed(ch, verse, [word]).status_code, 422)
        self.assertEqual(seed(1, 7, ["way"]).status_code, 404)
        self.assertEqual(seed(23, 4, ["walk"]).json()["words_new"], 1)
        selection = {
            1: ["doesn't", "walk", "counsel", "wicked", "scoffers"],
            2: ["delight", "LORD’s", "law", "meditates"],
            3: ["planted", "streams", "leaf", "wither", "prosper"],
            4: ["wicked", "chaff", "wind", "drives", "away"],
            5: ["judgment", "stand", "congregation", "sinners", "righteous"],
            6: ["knows", "way", "righteous", "wicked", "perish"],
        }
        old_text = self.client.get("/v1/chapters/psalms/23").json()["verses"][3]["text"]
        contexts = {"walk": ("Psalms 23:4", old_text)}
        for verse, words in selection.items():
            response = seed(1, verse, words)
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["words_with_translation"], len(words))
            text = body["verses"][verse - 1]["text"]
            for word in words:
                key = "lord" if word == "LORD’s" else word
                contexts.setdefault(key, (f"Psalms 1:{verse}", text))
        self.assertEqual(seed(1, 1, ["doesn’t"]).json()["words_existing"], 1)
        due = self.client.get("/v1/reviews/due?limit=50", headers=headers).json()["words"]
        self.assertEqual(
            {item["word"]: (item["origin"], item["context"]) for item in due}, contexts
        )

    def test_psalm_91_sample_seeds_only_web_and_retains_the_first_context(self):
        chapter = self.client.get("/v1/chapters/psalms/91")
        self.assertEqual(chapter.status_code, 200, chapter.text)
        body = chapter.json()
        self.assertEqual((body["book"], body["chapter"]), ("psalms", 91))
        self.assertEqual(body["verse_range"], "1-8")
        self.assertFalse(body["complete"])
        self.assertEqual([v["verse_number"] for v in body["verses"]], list(range(1, 9)))

        headers = self._auth_header(self._register("refuge@example.com")["access_token"])

        def seed(psalm, verse, words):
            return self.client.post(
                "/v1/vocabulary/seed",
                json={"book": "psalms", "chapter": psalm, "verse_number": verse, "words": words},
                headers=headers,
            )

        for psalm, verse, word in (
            (91, 1, "dwelleth"), (91, 3, "noisome"), (91, 4, "buckler"),
            (91, 5, "flieth"), (91, 6, "walketh"), (91, 7, "nigh"), (91, 8, "reward"),
            (91, 1, "refuge"), (1, 2, "fortress"), (23, 4, "shield"),
        ):
            self.assertEqual(seed(psalm, verse, [word]).status_code, 422)
        self.assertEqual(seed(91, 9, ["refuge"]).status_code, 404)
        self.assertEqual(seed(23, 4, ["shadow"]).json()["words_new"], 1)
        shadow = self.client.get("/v1/chapters/psalms/23").json()["verses"][3]["text"]
        contexts = {"shadow": ("Psalms 23:4", shadow)}
        selection = {
            1: ["dwells", "secret", "place", "rest", "shadow", "almighty"],
            2: ["refuge", "fortress", "trust"],
            3: ["deliver", "snare", "fowler", "deadly", "pestilence"],
            4: ["cover", "feathers", "wings", "refuge", "faithfulness", "shield", "rampart"],
            5: ["terror", "night", "arrow", "flies", "day"],
            6: ["pestilence", "walks", "darkness", "destruction", "wastes", "noonday"],
            7: ["thousand", "side", "ten", "right", "near"],
            8: ["look", "eyes", "recompense", "wicked"],
        }
        for verse, words in selection.items():
            seeded = seed(91, verse, words)
            self.assertEqual(seeded.status_code, 200, seeded.text)
            self.assertEqual(seeded.json()["words_with_translation"], len(words))
            for word in words:
                contexts.setdefault(word, (f"Psalms 91:{verse}", body["verses"][verse - 1]["text"]))
        due = self.client.get("/v1/reviews/due?limit=50", headers=headers).json()["words"]
        self.assertEqual(
            {item["word"]: (item["origin"], item["context"]) for item in due}, contexts
        )

    def test_genesis_vocabulary_keeps_the_selected_context(self):
        headers = self._auth_header(self._register("garden@example.com")["access_token"])
        selection = {
            11: ["yield"],
            12: ["yielded"],
            13: ["third"],
            14: ["lights", "seasons", "years"],
            15: ["give", "light", "earth"],
            16: ["greater", "lesser", "stars"],
            17: ["set", "them", "sky"],
            18: ["rule", "divide", "darkness"],
            19: ["fourth", "evening", "morning"],
            20: ["fly", "birds", "above"],
            21: ["creatures", "winged", "moves"],
            22: ["fill", "multiply", "fruitful"],
            23: ["fifth", "evening", "morning"],
            24: ["produce", "livestock", "creeping"],
            25: ["kind", "animals", "creeps"],
            26: ["image", "our", "likeness"],
            27: ["own", "his", "him"],
            28: ["dominion", "fish", "subdue"],
        }
        self._assert_genesis_contexts(headers, selection)

    def test_final_day_vocabulary_preserves_the_first_food_context(self):
        # Uma conta separada mantém cada consulta de revisão abaixo de 50 palavras.
        headers = self._auth_header(self._register("sixth@example.com")["access_token"])
        for verse in (29, 30):
            # “Meat” ocorre no texto KJV. A seleção de vocabulário usa a WEB.
            invalid = {"book": "genesis", "chapter": 1, "verse_number": verse, "words": ["meat"]}
            response = self.client.post("/v1/vocabulary/seed", json=invalid, headers=headers)
            self.assertEqual(response.status_code, 422)
        selection = {
            29: ["food", "given", "tree", "seed", "herb"],
            30: ["green", "life", "animal", "herb", "given", "food"],
            31: ["sixth", "very", "good"],
        }
        self._assert_genesis_contexts(headers, selection)

    def test_genesis_two_selects_words_only_from_the_requested_web_chapter(self):
        headers = self._auth_header(self._register("seventh@example.com")["access_token"])
        chapter = self.client.get("/v1/chapters/genesis/2")
        self.assertEqual(chapter.status_code, 200, chapter.text)
        body = chapter.json()
        self.assertEqual((body["book"], body["chapter"]), ("genesis", 2))
        self.assertEqual(body["verse_range"], "1-7")
        self.assertFalse(body["complete"])
        self.assertEqual([v["verse_number"] for v in body["verses"]], list(range(1, 8)))

        # A seleção precisa pertencer ao versículo WEB, mesmo havendo outra edição.
        for ch, verse, word in [
            (1, 1, "array"), (2, 1, "beginning"), (2, 1, "host"),
            (2, 5, "grew"), (2, 6, "face"), (2, 7, "mist"),
        ]:
            payload = {"book": "genesis", "chapter": ch, "verse_number": verse, "words": [word]}
            response = self.client.post("/v1/vocabulary/seed", json=payload, headers=headers)
            self.assertEqual(response.status_code, 422, response.text)

        selection = {
            1: ["heavens", "vast", "array", "finished"],
            2: ["seventh", "finished", "work", "done", "rested"],
            3: ["blessed", "seventh", "holy", "rested", "creation"],
            4: ["history", "generations", "heavens", "created", "lord"],
            5: ["plant", "field", "sprung", "rain", "till", "ground"],
            6: ["mist", "watered", "whole", "surface", "ground"],
            7: ["formed", "dust", "ground", "breathed", "nostrils", "breath", "life", "soul"],
        }
        self._assert_genesis_contexts(headers, selection, chapter_number=2)

    def _assert_genesis_contexts(self, headers, selection, chapter_number=1):
        chapter = self.client.get(f"/v1/chapters/genesis/{chapter_number}").json()
        verses = {item["verse_number"]: item["text"] for item in chapter["verses"]}
        origins = {}
        for number, words in selection.items():
            payload = {
                "book": "genesis",
                "chapter": chapter_number,
                "verse_number": number,
                "words": words,
            }
            response = self.client.post("/v1/vocabulary/seed", json=payload, headers=headers)
            self.assertEqual(response.status_code, 200, response.text)
            # Ao rever uma palavra em outro versículo, o contexto inicial é preservado.
            existing = sum(word in origins for word in words)
            self.assertEqual(response.json()["words_new"], len(words) - existing)
            self.assertEqual(response.json()["words_existing"], existing)
            self.assertEqual(response.json()["words_with_translation"], len(words))
            for word in words:
                origins.setdefault(word, number)
        due = self.client.get(
            "/v1/reviews/due", params={"limit": len(origins)}, headers=headers
        ).json()
        self.assertCountEqual([item["word"] for item in due["words"]], origins)
        for item in due["words"]:
            number = origins[item["word"]]
            self.assertEqual(item["origin"], f"Genesis {chapter_number}:{number}")
            self.assertEqual(item["context"], verses[number])

    def test_creeping_and_creeps_are_reviewed_in_their_own_web_contexts(self):
        headers = self._auth_header(self._register("creeping@example.com")["access_token"])

        def seed(verse, word):
            return self.client.post(
                "/v1/vocabulary/seed",
                json={"book": "genesis", "chapter": 1, "verse_number": verse, "words": [word]},
                headers=headers,
            )

        # A seleção de vocabulário utiliza o texto WEB. “Creepeth” pertence à KJV.
        for number, word in ((24, "creeps"), (25, "creeping"), (25, "creepeth")):
            self.assertEqual(seed(number, word).status_code, 422)
        expected = {"creeping": (24, "que rastejam"), "creeps": (25, "rasteja")}
        for word, (number, _) in expected.items():
            self.assertEqual(seed(number, word).json()["words_new"], 1)
        session = self.client.post("/v1/study-sessions", json={"limit": 5}, headers=headers)
        questions = session.json()["questions"]
        self.assertCountEqual([q["word"] for q in questions], expected)
        for question in questions:
            word = question["word"]
            number, translation = expected[word]
            self.assertEqual(question["origin"], f"Genesis 1:{number}")
            self.assertIn(word, question["context"].split())
            self.assertIn(translation, question["options"])
            answer = self.client.post(
                "/v1/reviews/answer",
                json={
                    "question_id": question["question_id"],
                    "selected": translation,
                    "idempotency_key": f"review-{word}",
                },
                headers=headers,
            )
            self.assertTrue(answer.json()["is_correct"])
            self.assertEqual(seed(number, word).json()["words_existing"], 1)
        self.assertEqual(self.client.get("/v1/reviews/due", headers=headers).json()["count"], 0)

    def test_due_is_read_only_empty_without_seed(self):
        auth = self._register("due@example.com")
        headers = self._auth_header(auth["access_token"])

        response = self.client.get("/v1/reviews/due?limit=3", headers=headers)
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertEqual(body["count"], 0)
        self.assertEqual(body["words"], [])
        self.assertNotIn("questions", body)

    def test_seed_selected_words_uses_the_first_saved_web_verse(self):
        auth = self._register("verse@example.com")
        headers = self._auth_header(auth["access_token"])
        route = "/v1/vocabulary/seed"
        selection = {"book": "genesis", "chapter": 1}
        for verse, word, new in [(2, "God’s", 1), (2, "GOD'S", 0), (1, "God", 0)]:
            payload = {**selection, "verse_number": verse, "words": [word]}
            result = self.client.post(route, json=payload, headers=headers)
            self.assertEqual(result.status_code, 200, result.text)
            self.assertEqual(result.json()["words_new"], new)
        due = self.client.get("/v1/reviews/due", headers=headers).json()
        self.assertEqual(due["count"], 1)
        word = due["words"][0]
        self.assertEqual(word["word"], "god")
        self.assertEqual(word["origin"], "Genesis 1:2")
        chapter = self.client.get("/v1/chapters/genesis/1").json()
        self.assertEqual(word["context"], chapter["verses"][1]["text"])

    def test_seed_selection_fills_missing_context_and_accepts_short_words(self):
        auth = self._register("context@example.com")
        headers = self._auth_header(auth["access_token"])
        route = "/v1/vocabulary/seed"
        payload = {"book": "psalms", "chapter": 23, "words": ["shepherd"]}
        legacy = self.client.post(route, json=payload, headers=headers)
        self.assertEqual(legacy.json()["words_new"], 1)
        payload.update(verse_number=1, words=["shepherd:", "I", "my", "shepherd"])
        selected = self.client.post(route, json=payload, headers=headers)
        self.assertEqual(selected.status_code, 200, selected.text)
        self.assertEqual(selected.json()["words_existing"], 1)
        due = self.client.get("/v1/reviews/due", headers=headers).json()
        self.assertEqual({item["word"] for item in due["words"]}, {"shepherd", "my", "i"})
        for item in due["words"]:
            self.assertEqual(item["origin"], "Psalms 23:1")
            self.assertEqual(item["context"], "Yahweh is my shepherd: I shall lack nothing.")

    def test_seed_invalid_selections_do_not_create_any_vocabulary(self):
        auth = self._register("invalid-selection@example.com")
        headers = self._auth_header(auth["access_token"])
        verse = {"book": "psalms", "chapter": 23, "verse_number": 1}
        for options, status in [
            ({}, 422),
            ({"words": []}, 422),
            ({"words": ["shepherd", "pastures"]}, 422),
            ({"words": ["my shepherd"]}, 422),
            ({"words": ["shepherd"], "verse_number": 0}, 422),
            ({"words": ["shepherd"], "verse_number": 7}, 404),
        ]:
            with self.subTest(options=options):
                result = self.client.post(
                    "/v1/vocabulary/seed", json={**verse, **options}, headers=headers
                )
                self.assertEqual(result.status_code, status, result.text)
        due = self.client.get("/v1/reviews/due", headers=headers).json()
        self.assertEqual(due["count"], 0)

    def test_study_session_emits_questions_without_correct(self):
        auth = self._register("session@example.com")
        headers = self._auth_header(auth["access_token"])
        # Duas amostras aleatórias do capítulo podem não ter palavras em comum.
        words = ["light", "earth", "darkness"]
        seed = self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1, "words": words},
            headers=headers,
        )
        self.assertEqual(seed.status_code, 200, seed.text)

        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 3},
            headers=headers,
        )
        self.assertEqual(session.status_code, 200, session.text)
        body = session.json()
        self.assertEqual(body["count"], len(words))
        self.assertEqual({q["word"] for q in body["questions"]}, set(words))
        for question in body["questions"]:
            self.assertTrue(question["question_id"])
            self.assertNotIn("correct", question)

        # Segunda emissão reutiliza os mesmos question_ids (anti-farming)
        again = self.client.post(
            "/v1/study-sessions",
            json={"limit": 3},
            headers=headers,
        )
        self.assertEqual(again.status_code, 200, again.text)
        self.assertCountEqual(again.json()["questions"], body["questions"])

    def test_due_requires_auth(self):
        response = self.client.get("/v1/reviews/due")
        self.assertEqual(response.status_code, 401)

    def test_review_answer_via_session_is_idempotent(self):
        auth = self._register("answer@example.com")
        headers = self._auth_header(auth["access_token"])
        self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )
        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 1},
            headers=headers,
        ).json()
        q = session["questions"][0]
        selected = q["options"][0]

        payload = {
            "question_id": q["question_id"],
            "selected": selected,
            "idempotency_key": "session-1-question-1",
        }
        first = self.client.post("/v1/reviews/answer", json=payload, headers=headers)
        repeated = self.client.post("/v1/reviews/answer", json=payload, headers=headers)

        self.assertEqual(first.status_code, 200, first.text)
        self.assertEqual(repeated.status_code, 200, repeated.text)
        self.assertFalse(first.json()["already_processed"])
        self.assertTrue(repeated.json()["already_processed"])

        progress = self.client.get("/v1/progress", headers=headers).json()
        self.assertEqual(progress["xp"], first.json()["xp_awarded"])

    def test_idempotency_key_conflict_on_different_question(self):
        auth = self._register("conflict@example.com")
        headers = self._auth_header(auth["access_token"])
        self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=headers,
        )
        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 2},
            headers=headers,
        ).json()
        qs = session["questions"]
        if len(qs) < 2:
            self.skipTest("precisa de ao menos 2 perguntas")

        key = "shared-key"
        first = self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": qs[0]["question_id"],
                "selected": qs[0]["options"][0],
                "idempotency_key": key,
            },
            headers=headers,
        )
        self.assertEqual(first.status_code, 200, first.text)

        conflict = self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": qs[1]["question_id"],
                "selected": qs[1]["options"][0],
                "idempotency_key": key,
            },
            headers=headers,
        )
        self.assertEqual(conflict.status_code, 409, conflict.text)

    def test_users_are_isolated(self):
        alice = self._register("alice-iso@example.com")
        bob = self._register("bob-iso@example.com")

        self.client.post(
            "/v1/vocabulary/seed",
            json={"book": "genesis", "chapter": 1},
            headers=self._auth_header(alice["access_token"]),
        )
        session = self.client.post(
            "/v1/study-sessions",
            json={"limit": 1},
            headers=self._auth_header(alice["access_token"]),
        ).json()
        q = session["questions"][0]
        self.client.post(
            "/v1/reviews/answer",
            json={
                "question_id": q["question_id"],
                "selected": q["options"][0],
                "idempotency_key": "alice-key",
            },
            headers=self._auth_header(alice["access_token"]),
        )

        bob_progress = self.client.get(
            "/v1/progress",
            headers=self._auth_header(bob["access_token"]),
        ).json()
        self.assertEqual(bob_progress["xp"], 0)

    def test_unknown_chapter_is_404(self):
        response = self.client.get("/v1/chapters/dictionary_psalms23/1")
        self.assertEqual(response.status_code, 404)


if __name__ == "__main__":
    unittest.main()
