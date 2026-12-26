import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from api.catalog import passages
from api.main import app
from api.repositories.mastery_repo import practice
from api.schemas.journey import MISSIONS
from api.schemas.mastery import AnswerEvent, ListenEvent, PronounceEvent
from app.domain.mastery import InvalidPractice, Mastery, matches_verse
from app.languages import SUPPORTED_NATIVE_LANGUAGES
from app.parser import extract_words
from app.quiz import get_translation, load_dictionary


PLACE = {"book": "psalms", "chapter": 23, "verse": 1, "version": "web"}
TEXT = "Yahweh is my shepherd: I shall lack nothing."
ANSWER = "Nada me faltará."


def attempt(kind: str, *, place: dict | None = None, **evidence):
    return {**(place or PLACE), "event_id": uuid4().hex, "kind": kind, "evidence": evidence}


def chapter_words(book, chapter):
    return {
        word
        for card in passages().values()
        if (card.book, card.chapter) == (book, chapter)
        for word in extract_words(card.text)
    }


class MasteryTests(unittest.TestCase):
    def test_genesis_two_quiz_terms_cover_both_editions_in_all_languages(self):
        words = chapter_words("genesis", 2)
        self.assertTrue({
            "array", "host", "seventh", "rested", "holy", "sanctified", "history",
            "generations", "sprung", "grew", "till", "mist", "watered", "dust",
            "formed", "breathed", "nostrils", "breath", "soul",
        } <= words)
        self._assert_translated(words)

    def test_psalm_one_quiz_terms_cover_both_editions_in_all_languages(self):
        words = chapter_words("psalms", 1)
        self.assertTrue({
            "doesn't", "walketh", "standeth", "sitteth", "scoffers", "scornful",
            "delight", "lord", "law", "meditates", "meditate", "streams", "rivers",
            "planted", "leaf", "wither", "prosper",
            "chaff", "wind", "drives", "driveth", "away", "therefore", "judgment",
            "congregation", "knows", "knoweth", "way", "righteous", "perish",
        } <= words)
        self._assert_translated(words)

    def test_psalm_91_quiz_terms_cover_both_editions_in_all_languages(self):
        words = chapter_words("psalms", 91)
        self.assertTrue({
            "dwells", "dwelleth", "secret", "rest", "abide", "shadow", "almighty",
            "refuge", "fortress", "trust", "deliver", "snare", "fowler", "deadly",
            "noisome", "pestilence", "feathers", "wings", "faithfulness", "truth",
            "shield", "rampart", "buckler", "afraid", "terror", "night", "arrow",
            "flies", "flieth", "walks", "walketh", "darkness", "destruction", "wastes",
            "wasteth", "noonday", "thousand", "fall", "side", "right", "near", "nigh",
            "eyes", "behold", "recompense", "reward", "wicked",
        } <= words)
        self._assert_translated(words)

    def _assert_translated(self, words):
        dictionary = load_dictionary()
        for word in sorted(words):
            for lang in SUPPORTED_NATIVE_LANGUAGES:
                with self.subTest(word=word, lang=lang):
                    self.assertTrue(get_translation(word, dictionary, native_lang=lang))

    def test_review_intervals_preserve_previous_achievements(self):
        now = datetime(2026, 1, 2, tzinfo=UTC)
        state = Mastery()
        for kind in ["listen", "understand", "pronounce"]:
            state = state.advance(kind, True, now)
        for number, days in enumerate([1, 3, 7, 14, 30, 30]):
            self.assertEqual(state.review_count, number)
            self.assertFalse(state.due(now))
            self.assertEqual(state.next_review, now + timedelta(days=days))
            with self.assertRaises(InvalidPractice):
                state.advance("recall", True, state.next_review - timedelta(seconds=1))
            now = state.next_review
            self.assertTrue(state.due(now))
            state = state.advance("recall", True, now)
            self.assertEqual(state.stage, "memorized")

        missed = state.advance("recall", False, state.next_review)
        self.assertTrue(missed.needs_review)
        self.assertEqual(missed.stage, "memorized")
        self.assertEqual(missed.review_count, 0)
        self.assertEqual(missed.advance("listen", True, state.next_review), missed)

    def test_recall_normalizes_punctuation_but_requires_word_order(self):
        self.assertTrue(matches_verse("God's  spirit.", "God’s Spirit"))
        self.assertTrue(matches_verse("GODS SPIRIT", "God’s Spirit"))
        self.assertFalse(matches_verse("Spirit God’s", "God’s Spirit"))
        self.assertFalse(matches_verse("Yahweh is my shepherd.", TEXT))


class MasteryApiTests(unittest.TestCase):
    def setUp(self):
        folder = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(
            patch.dict(
                os.environ,
                BIBLELINGO_DB_PATH=str(Path(folder) / "practice.db"),
                DATABASE_URL="",
            )
        )
        self.client = self.enterContext(TestClient(app))

    def register(self):
        response = self.client.post(
            "/v1/auth/register",
            json={"email": f"{uuid4().hex}@example.com", "password": "secret123"},
        )
        self.assertEqual(response.status_code, 201)
        return {"Authorization": "Bearer " + response.json()["access_token"]}

    def test_public_cards_match_both_editions(self):
        response = self.client.get("/v1/mastery/lessons")
        self.assertEqual(response.status_code, 200)
        cards = response.json()["items"]
        self.assertEqual(len(cards), 2 * MISSIONS)
        for edition in ("web", "kjv"):
            self.assertEqual(sum(c["version"] == edition for c in cards), MISSIONS)
        for card in cards:
            self.assertEqual(len(set(card["options"])), 3)
            self.assertIn(card["answer"], card["options"])
            self.assertNotIn("text", card)

        expected = []
        for book, chapter, source in (
            ("psalms", 23, "psalms"),
            ("genesis", 1, "genesis"),
            ("genesis", 2, "genesis2"),
            ("psalms", 1, "psalms1"),
            ("psalms", 91, "psalms91"),
        ):
            kjv_file = Path(f"frontend/src/sanctuary/content/{source}-kjv.json")
            kjv = json.loads(kjv_file.read_text(encoding="utf-8"))
            web = self.client.get(f"/v1/chapters/{book}/{chapter}").json()["verses"]
            self.assertEqual(len(kjv), len(web))
            for i, item in enumerate(web, 1):
                self.assertEqual(item["verse_number"], i)
                self.assertEqual(passages()[book, chapter, i, "web"].text, item["text"])
                self.assertEqual(passages()[book, chapter, i, "kjv"].text, kjv[i - 1])
                expected.append((book, chapter, i))
        # A expansão é no fim da trilha. A posição de cada estrela antiga é estável.
        for edition in ("web", "kjv"):
            trail = [
                (c["book"], c["chapter"], c["verse"]) for c in cards if c["version"] == edition
            ]
            self.assertEqual(trail, expected)

    def test_stores_each_book_chapter_verse_and_edition_independently(self):
        headers = self.register()
        expected = []
        for card in passages().values():
            expected.append((*card.key, "understood"))
            place = card.model_dump(include={"book", "chapter", "verse", "version"})
            for event, stage in [
                (attempt("listen", place=place, coverage=1), "heard"),
                (attempt("understand", place=place, answer=card.answer), "understood"),
            ]:
                response = self.client.post("/v1/mastery", json=event, headers=headers)
                self.assertEqual(response.status_code, 200, response.text)
                self.assertEqual(response.json()["item"]["stage"], stage)
        saved = self.client.get("/v1/mastery", headers=headers).json()["items"]
        self.assertCountEqual(
            [(v["book"], v["chapter"], v["verse"], v["version"], v["stage"]) for v in saved],
            expected,
        )

    def test_delayed_listening_event_cannot_be_reused_for_another_passage(self):
        headers = self.register()
        url = "/v1/mastery"
        first = {"book": "genesis", "chapter": 1, "verse": 1, "version": "web"}
        event = attempt("listen", place=first, coverage=1)
        saved = self.client.post(url, headers=headers, json=event)
        self.assertEqual(saved.status_code, 200, saved.text)
        for change in ({"chapter": 2}, {"book": "psalms"}, {"version": "kjv"}):
            collision = self.client.post(url, headers=headers, json={**event, **change})
            self.assertEqual(collision.status_code, 409, collision.text)
        replay = self.client.post(url, headers=headers, json=event)
        self.assertTrue(replay.json()["already_processed"])
        self.assertEqual(
            self.client.get(url, headers=headers).json()["items"], [saved.json()["item"]]
        )

    def test_memory_review_requires_the_studied_passage_and_edition(self):
        start = datetime(2026, 1, 2, tzinfo=UTC)
        due = start + timedelta(days=1)
        user = uuid4().hex
        for card in passages().values():
            book, chapter, verse, version = card.key
            with self.subTest(book=book, chapter=chapter, verse=verse, version=version):
                place = card.model_dump(include={"book", "chapter", "verse", "version"})
                other = "kjv" if version == "web" else "web"
                other_text = passages()[book, chapter, verse, other].text
                listen = ListenEvent(**attempt("listen", place=place, coverage=1))
                answer = AnswerEvent(**attempt("understand", place=place, answer=card.answer))
                voice = PronounceEvent(**attempt("pronounce", place=place, score=92))
                practice(user, listen, now=start)
                practice(user, answer, now=start)
                self.assertEqual(practice(user, voice, now=start).item.next_review, due)
                correct = AnswerEvent(**attempt("recall", place=place, answer=card.text))
                with self.assertRaises(InvalidPractice):
                    practice(user, correct, now=due - timedelta(seconds=1))
                for old_book, old_chapter in (("genesis", 1), ("psalms", 23), ("psalms", 1)):
                    previous = passages().get((old_book, old_chapter, verse, version))
                    if previous and previous.key != card.key:
                        old = AnswerEvent(**attempt("recall", place=place, answer=previous.text))
                        self.assertFalse(practice(user, old, now=due).correct)
                wrong = AnswerEvent(**attempt("recall", place=place, answer=other_text))
                self.assertFalse(practice(user, wrong, now=due).correct)
                result = practice(user, correct, now=due)
                self.assertEqual(result.item.stage, "memorized")
                self.assertEqual(result.item.next_review, due + timedelta(days=3))
                review_at = due + timedelta(days=3)
                for days in (7, 14, 30):
                    recall = AnswerEvent(**attempt("recall", place=place, answer=card.text))
                    result = practice(user, recall, now=review_at)
                    review_at += timedelta(days=days)
                    self.assertEqual(result.item.next_review, review_at)

    def test_auth_evidence_and_prerequisites(self):
        url = "/v1/mastery"
        self.assertEqual(self.client.get(url).status_code, 401)
        listening = attempt("listen", coverage=0.95)
        self.assertEqual(self.client.post(url, json=listening).status_code, 401)
        headers = self.register()
        for payload in [
            attempt("listen", coverage=True),
            attempt("listen", coverage=1.1),
            attempt("listen", coverage=1, audio="extraneous"),
            attempt("listen", score=100),
            dict(listening, verse=7),
            dict(listening, chapter=22),
            dict(listening, user_id="other"),
            attempt("understand", answer=ANSWER),
            attempt("pronounce", score=100),
            attempt("recall", answer=TEXT),
        ]:
            with self.subTest(payload=payload):
                self.assertEqual(
                    self.client.post(url, json=payload, headers=headers).status_code, 422
                )
        self.assertEqual(self.client.get(url, headers=headers).json()["items"], [])

    def test_altar_grace_replay_and_edition_and_user_isolation(self):
        headers = self.register()
        url = "/v1/mastery"

        def send(payload, status=200):
            response = self.client.post(url, headers=headers, json=payload)
            self.assertEqual(response.status_code, status, response.text)
            return response.json()

        self.assertEqual(send(attempt("listen", coverage=0.85))["item"]["stage"], "new")
        listening = attempt("listen", coverage=0.9)
        heard = send(listening)
        self.assertEqual(heard["item"]["stage"], "heard")
        self.assertFalse(heard["item"]["due"])
        send(dict(listening, evidence={"coverage": 0.2}), 409)
        send(attempt("understand", answer="Not an option"), 422)
        failed = send(attempt("understand", answer="Nada esquecerei."))["item"]
        self.assertTrue(failed["needs_review"])
        self.assertTrue(failed["due"])
        self.assertEqual(send(attempt("listen", coverage=1))["item"], failed)
        self.assertTrue(send(listening)["already_processed"])
        self.assertEqual(self.client.get(url, headers=headers).json()["items"], [failed])

        success = send(attempt("understand", answer=ANSWER))["item"]
        self.assertEqual(success["stage"], "understood")
        self.assertFalse(success["due"])
        self.assertTrue(send(attempt("pronounce", score=69))["item"]["needs_review"])
        pronounced = send(attempt("pronounce", score=70))["item"]
        self.assertEqual(pronounced["stage"], "pronounced")
        self.assertFalse(pronounced["due"])
        self.assertEqual(send(attempt("pronounce", score=88))["item"], pronounced)
        send(attempt("recall", answer=TEXT), 422)
        send(dict(attempt("listen", coverage=1), version="kjv"))
        items = self.client.get(url, headers=headers).json()["items"]
        self.assertEqual(
            {i["version"]: i["stage"] for i in items}, {"web": "pronounced", "kjv": "heard"}
        )
        self.assertEqual(self.client.get("/v1/progress", headers=headers).json()["xp"], 0)
        self.assertEqual(self.client.get(url, headers=self.register()).json()["items"], [])

    def test_simultaneous_recall_counts_once(self):
        user = uuid4().hex
        start = datetime(2026, 1, 2, tzinfo=UTC)
        for event in (
            ListenEvent(**attempt("listen", coverage=1)),
            AnswerEvent(**attempt("understand", answer=ANSWER)),
            PronounceEvent(**attempt("pronounce", score=100)),
        ):
            practice(user, event, now=start)
        due = start + timedelta(days=1)
        miss = AnswerEvent(**attempt("recall", answer="Yahweh is my shepherd"))
        self.assertTrue(practice(user, miss, now=due).item.needs_review)
        recall = AnswerEvent(**attempt("recall", answer=TEXT.upper()))

        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(lambda _: practice(user, recall, now=due), range(4)))
        self.assertEqual(sum(r.already_processed for r in results), 3)
        for result in results:
            self.assertTrue(result.correct)
            self.assertEqual(result.item.stage, "memorized")
            self.assertEqual(result.item.review_count, 1)
            self.assertEqual(result.item.next_review, due + timedelta(days=3))
            self.assertFalse(result.item.due)
