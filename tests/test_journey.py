import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from api.web import build_app


URL = "/api/v1/journey"
EMPTY = {"stars": [0] * 16, "best": 0, "days": []}


class JourneyTests(unittest.TestCase):
    def setUp(self):
        folder = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.enterContext(
            patch.dict(os.environ, BIBLELINGO_DB_PATH=str(folder / "game.db"), DATABASE_URL="")
        )
        self.client = self.enterContext(TestClient(build_app(folder / "public")))
        self.headers = self.register()

    def register(self):
        response = self.client.post(
            "/api/v1/auth/register",
            json={"email": f"{uuid4().hex}@example.com", "password": "secret123"},
        )
        self.assertEqual(response.status_code, 201)
        return {"Authorization": "Bearer " + response.json()["access_token"]}

    def sync(self, snapshot):
        response = self.client.post(URL, json=snapshot, headers=self.headers)
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def test_records_are_private_and_separate_from_study(self):
        self.assertEqual(self.client.get(URL).status_code, 401)
        self.assertEqual(self.client.post(URL, json=EMPTY).status_code, 401)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), EMPTY)
        first = dict(EMPTY, stars=[3, 1] + [0] * 14, days=["2024-01-02"], best=24)
        self.assertEqual(self.sync(first), first)
        second = dict(EMPTY, stars=[1, 2, 2] + [0] * 13, days=["2024-01-02", "2024-01-01"])
        merged = dict(EMPTY, stars=[3, 2, 2] + [0] * 13, days=sorted(second["days"]), best=24)
        for snapshot in (second, first, EMPTY):
            self.assertEqual(self.sync(snapshot), merged)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), merged)
        self.assertEqual(self.client.get(URL, headers=self.register()).json(), EMPTY)
        progress = self.client.get("/api/v1/progress", headers=self.headers).json()
        self.assertEqual(progress["xp"], 0)
        self.assertEqual(progress["current_streak"], 0)
        mastery = self.client.get("/api/v1/mastery", headers=self.headers).json()
        self.assertEqual(mastery["items"], [])

    def test_invalid_snapshots_do_not_modify_records(self):
        for payload in [
            {},
            dict(EMPTY, user_id="other"),
            dict(EMPTY, xp=50),
            dict(EMPTY, stars=[0] * 15),
            dict(EMPTY, stars=[1] * 17),
            dict(EMPTY, stars=[2, 0, 1] + [0] * 13),
            *(dict(EMPTY, stars=[value] + [0] * 15) for value in (-1, 4, True, 2.2, "1")),
            *(dict(EMPTY, best=value) for value in (-1, 100001, True, 2.2, "42")),
            dict(EMPTY, days=["2023-02-29"]),
            dict(EMPTY, days=["2024-1-1"]),
            dict(EMPTY, days=["2024-01-01"] * 2),
            dict(EMPTY, days=["9999-12-31"]),
            dict(EMPTY, days=[0]),
        ]:
            with self.subTest(payload=payload):
                response = self.client.post(URL, json=payload, headers=self.headers)
                self.assertEqual(response.status_code, 422)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), EMPTY)

    def test_history_is_bounded_to_latest_365_days(self):
        days = [(date(2024, 1, 1) + timedelta(days=i)).isoformat() for i in range(366)]
        response = self.client.post(URL, json=dict(EMPTY, days=days), headers=self.headers)
        self.assertEqual(response.status_code, 422)
        self.sync(dict(EMPTY, days=days[:-1]))
        merged = self.sync(dict(EMPTY, days=days[-1:]))
        self.assertEqual(merged["days"], days[1:])

    def test_guardian_medals_survive_older_devices_and_keep_each_stage_best(self):
        previous = dict(
            EMPTY,
            stars=[2, 3] + [0] * 14,
            best=120,
            sky={"words": {"green": {"at": 1, "box": 1}}, "charts": {"2024-04-05": 4}},
        )
        self.assertEqual(self.sync(previous), previous)
        self.assertEqual(self.sync(dict(EMPTY, guardians=[0] * 9)), previous)
        first = dict(EMPTY, guardians=[3, 1, 2] + [0] * 6)
        second = dict(EMPTY, guardians=[1, 3, 1, 2] + [0] * 5)
        self.assertEqual(self.sync(first), dict(previous, guardians=first["guardians"]))
        merged = dict(previous, guardians=[3, 3, 2, 2] + [0] * 5)
        for payload in (second, first, EMPTY, previous, dict(EMPTY, guardians=[0] * 9)):
            self.assertEqual(self.sync(payload), merged)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), merged)
        self.assertEqual(self.client.get(URL, headers=self.register()).json(), EMPTY)

    def test_guardian_scores_require_nine_consecutive_integer_grades(self):
        full = dict(EMPTY, guardians=[3] * 9)
        self.assertEqual(self.sync(full), full)
        for invalid in [
            None,
            [],
            [0] * 8,
            [1] * 10,
            [0] * 8 + [1],
            [3, 2, 0, 1] + [0] * 5,
            *([value] + [0] * 8 for value in (-1, 4, True, "2", 1.5, 3.0)),
        ]:
            with self.subTest(guardians=invalid):
                payload = dict(EMPTY, guardians=invalid, best=777)
                response = self.client.post(URL, json=payload, headers=self.headers)
                self.assertEqual(response.status_code, 422)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), full)

    def test_constellations_merge_without_changing_legacy_snapshots(self):
        previous = dict(EMPTY, best=145, stars=[3] + [0] * 15, days=["2024-04-09"])
        self.assertEqual(self.sync(previous), previous)
        self.assertEqual(self.sync(dict(EMPTY, sky={"words": {}, "charts": {}})), previous)
        first = {
            "words": {
                "shepherd": {"at": 40, "box": 5},
                "green": {"at": 15, "box": 1},
                "pastures": {"at": 20, "box": 4},
            },
            "charts": {"2024-04-01": 0, "2024-04-05": 2, "2024-04-09": 4},
        }
        second = {
            "words": {
                "shepherd": {"at": 50, "box": 0},
                "green": {"at": 14, "box": 5},
                "pastures": {"at": 20, "box": 2},
                "nothing": {"at": 99, "box": 3},
            },
            "charts": {"2024-04-10": 0, "2024-04-05": 3, "2024-04-09": 1},
        }
        self.assertEqual(self.sync(dict(EMPTY, sky=first)), dict(previous, sky=first))
        expected = dict(
            previous,
            sky={
                "words": dict(second["words"], green=first["words"]["green"]),
                "charts": {"2024-04-01": 0, "2024-04-05": 3, "2024-04-09": 4, "2024-04-10": 0},
            },
        )
        for payload in (dict(EMPTY, sky=second), dict(EMPTY, sky=first), previous, EMPTY):
            self.assertEqual(self.sync(payload), expected)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), expected)
        self.assertEqual(self.client.get(URL, headers=self.register()).json(), EMPTY)
        self.assertEqual(self.client.get("/api/v1/progress", headers=self.headers).json()["xp"], 0)

    def test_constellation_bounds_at_validation_and_after_merge(self):
        days = [(date(2024, 1, 1) + timedelta(days=i)).isoformat() for i in range(366)]
        words = {chr(97 + i // 26) + chr(97 + i % 26): {"at": i + 1, "box": 3} for i in range(67)}
        sky = {"words": words, "charts": dict.fromkeys(days, 0)}
        for invalid in (dict(sky, charts={}), dict(sky, words={})):
            response = self.client.post(URL, headers=self.headers, json=dict(EMPTY, sky=invalid))
            self.assertEqual(response.status_code, 422)
        items = list(words.items())
        legacy = {"words": dict(items[:48]), "charts": dict.fromkeys(days[:-1], 0)}
        extra = {"words": dict(items[48:66]), "charts": {}}
        initial = dict(legacy, words=dict(items[:66]))
        self.assertEqual(self.sync(dict(EMPTY, sky=legacy))["sky"], legacy)
        self.assertEqual(self.sync(dict(EMPTY, sky=extra))["sky"], initial)
        self.assertEqual(self.sync(dict(EMPTY, sky=legacy))["sky"], initial)
        self.assertEqual(self.sync(dict(EMPTY, sky=initial))["sky"], initial)
        latest = {"words": dict(items[1:]), "charts": dict.fromkeys(days[1:], 0)}
        newest = {"words": dict(items[-1:]), "charts": {days[-1]: 0}}
        self.assertEqual(self.sync(dict(EMPTY, sky=newest))["sky"], latest)
        oldest = {"words": dict(items[:1]), "charts": {days[0]: 5}}
        self.assertEqual(self.sync(dict(EMPTY, sky=oldest))["sky"], latest)

    def test_invalid_constellation_state_cannot_replace_saved_progress(self):
        valid = {"words": {"day": {"at": 1, "box": 0}}, "charts": {"2024-02-29": 5}}
        saved = self.sync(dict(EMPTY, sky=valid))
        for sky in [
            {"words": {}},
            {"charts": {}},
            dict(valid, xp=200),
            *(dict(valid, words={k: valid["words"]["day"]}) for k in ("", "A", "a2", "a" * 25)),
            *(
                dict(valid, words={"day": {"at": at, "box": 1}})
                for at in (0, -1, True, "10", 1.2, 10**13)
            ),
            *(
                dict(valid, words={"day": {"at": 2, "box": box}})
                for box in (-1, 6, False, 1.5, "1")
            ),
            *(
                dict(valid, charts={day: 0})
                for day in ("2023-02-29", "2024-2-3", "9999-12-31", "today")
            ),
            *(dict(valid, charts={"2024-02-29": value}) for value in (-1, 6, True, 2.1, "2")),
        ]:
            with self.subTest(sky=sky):
                response = self.client.post(URL, json=dict(EMPTY, sky=sky), headers=self.headers)
                self.assertEqual(response.status_code, 422)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), saved)

    def test_concurrent_first_sync(self):
        snapshots = [
            dict(EMPTY, stars=[3] + [0] * 15, days=["2024-02-29"]),
            dict(EMPTY, stars=[1, 2] + [0] * 14, days=["2024-03-01"]),
            dict(EMPTY, best=100_000),
        ]
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(self.sync, snapshots))
        merged = self.client.get(URL, headers=self.headers).json()
        self.assertEqual(merged["stars"], [3, 2] + [0] * 14)
        self.assertEqual(merged["days"], ["2024-02-29", "2024-03-01"])
        self.assertEqual(merged["best"], 100_000)
