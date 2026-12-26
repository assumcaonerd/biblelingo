import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from api.database import connect, connect_readonly
from api.schemas.journey import JOURNEY_SIZES, MAX_WORDS, MISSIONS
from api.web import build_app


URL = "/api/v1/journey"
EMPTY = {"stars": [0] * MISSIONS, "best": 0, "days": []}
EMPTY_ROUTE = {"hits": 0, "pearls": 0, "score": 0}


def ratings(*scores):
    return list(scores) + [0] * (MISSIONS - len(scores))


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
        first = dict(EMPTY, stars=ratings(3, 1), days=["2024-01-02"], best=24)
        self.assertEqual(self.sync(first), first)
        second = dict(EMPTY, stars=ratings(1, 2, 2), days=["2024-01-02", "2024-01-01"])
        merged = dict(EMPTY, stars=ratings(3, 2, 2), days=sorted(second["days"]), best=24)
        for snapshot in (second, first, EMPTY):
            self.assertEqual(self.sync(snapshot), merged)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), merged)
        self.assertEqual(self.client.get(URL, headers=self.register()).json(), EMPTY)
        progress = self.client.get("/api/v1/progress", headers=self.headers).json()
        self.assertEqual(progress["xp"], 0)
        self.assertEqual(progress["current_streak"], 0)
        mastery = self.client.get("/api/v1/mastery", headers=self.headers).json()
        self.assertEqual(mastery["items"], [])

    def test_existing_database_and_old_devices_keep_stars_during_expansion(self):
        for width in JOURNEY_SIZES[:-1]:
            with self.subTest(width=width):
                self._check_saved_journey(width)

    def _check_saved_journey(self, width):
        # Uma linha gravada antes da atualização não passa pelo novo POST.
        old = dict(
            EMPTY,
            stars=[2] * width,
            best=776,
            days=["2024-02-29"],
            sky={"words": {"light": {"box": 2, "at": 42}}, "charts": {"2024-02-29": 4}},
            guardians=[3, 2, 1] + [0] * 6,
            river=[{"hits": 5, "pearls": 10, "score": 800}, EMPTY_ROUTE, EMPTY_ROUTE],
        )
        user = self.client.get("/api/v1/me", headers=self.headers).json()["id"]
        with connect() as conn:
            conn.execute(
                "INSERT INTO game_journey (user_id, snapshot_json) VALUES (?, ?) "
                "ON CONFLICT(user_id) DO UPDATE SET snapshot_json=excluded.snapshot_json",
                (user, json.dumps(old)),
            )
        expanded = dict(old, stars=ratings(*old["stars"]))
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), expanded)
        self.assertEqual(self.sync(old), expanded)

        # O aparelho antigo ainda pode melhorar a primeira fase sem apagar
        # os mundos que só o aparelho atualizado conhece.
        new_stars = [1 + i % 3 for i in range(MISSIONS - width)]
        latest = dict(EMPTY, stars=[1] * width + new_stars)
        self.assertEqual(self.sync(latest), dict(old, stars=old["stars"] + new_stars))
        old_device = dict(EMPTY, stars=[3] + [0] * (width - 1))
        expected = dict(old, stars=[3] + old["stars"][1:] + new_stars)
        self.assertEqual(self.sync(old_device), expected)
        self.assertEqual(self.sync(old), expected)
        with connect_readonly() as conn:
            saved = conn.execute(
                "SELECT snapshot_json FROM game_journey WHERE user_id = ?", (user,)
            ).fetchone()
        self.assertEqual(json.loads(saved["snapshot_json"]), expected)

    def test_each_published_width_is_accepted_without_giving_away_stars(self):
        self.assertEqual(JOURNEY_SIZES[:14], (16, 19, 22, 25, 29, 31, 34, 37, 40, 44, 47, 50, 54, 58))
        for width in JOURNEY_SIZES:
            with self.subTest(width=width):
                stars = [3] * width
                self.assertEqual(self.sync(dict(EMPTY, stars=stars))["stars"], ratings(*stars))

    def test_invalid_snapshots_do_not_modify_records(self):
        for payload in [
            {},
            dict(EMPTY, user_id="other"),
            dict(EMPTY, xp=50),
            dict(EMPTY, stars=[0] * 15),
            dict(EMPTY, stars=[1] * (MISSIONS + 1)),
            *(dict(EMPTY, stars=[1] * n) for n in range(16, MISSIONS) if n not in JOURNEY_SIZES),
            dict(EMPTY, stars=[2, 0, 1] + [0] * 13),
            dict(EMPTY, stars=[1] * (MISSIONS - 2) + [0, 1]),
            dict(EMPTY, stars=[1] * (MISSIONS - 1) + [False]),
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
            stars=ratings(2, 3),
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

    def test_river_records_keep_independent_bests_and_survive_older_clients(self):
        previous = dict(
            EMPTY,
            guardians=[2, 1] + [0] * 7,
            sky={"words": {"light": {"at": 100, "box": 3}}, "charts": {"2024-04-01": 2}},
        )
        self.assertEqual(self.sync(previous), previous)
        empty_river = dict(EMPTY, river=[EMPTY_ROUTE] * 3)
        self.assertEqual(self.sync(empty_river), previous)

        first = [EMPTY_ROUTE, dict(EMPTY_ROUTE, pearls=5), {"hits": 6, "pearls": 8, "score": 450}]
        second = [
            dict(EMPTY_ROUTE, score=100),
            EMPTY_ROUTE,
            {"hits": 2, "pearls": 18, "score": 380},
        ]
        self.assertEqual(self.sync(dict(EMPTY, river=first)), dict(previous, river=first))
        expected = dict(previous, river=[second[0], first[1], dict(first[2], pearls=18)])
        for payload in (dict(EMPTY, river=second), dict(EMPTY, river=first), previous, empty_river):
            self.assertEqual(self.sync(payload), expected)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), expected)
        self.assertEqual(self.client.get(URL, headers=self.register()).json(), EMPTY)
        self.assertEqual(self.client.get("/api/v1/progress", headers=self.headers).json()["xp"], 0)

    def test_invalid_river_records_cannot_modify_a_saved_journey(self):
        full = dict(EMPTY, river=[{"hits": 6, "pearls": 18, "score": 10_000}] * 3)
        self.assertEqual(self.sync(full), full)
        invalid = [None, [], [EMPTY_ROUTE] * 2, [EMPTY_ROUTE] * 4]
        for route in (None, {}, {"hits": 0, "pearls": 0}, dict(EMPTY_ROUTE, extra=1)):
            invalid.append([EMPTY_ROUTE, route, EMPTY_ROUTE])
        for field, maximum in full["river"][0].items():
            for value in (-1, maximum + 1, True, "1", 1.5, 1.0, None):
                invalid.append([EMPTY_ROUTE, {**EMPTY_ROUTE, field: value}, EMPTY_ROUTE])
        for river in invalid:
            with self.subTest(river=river):
                payload = dict(EMPTY, best=80, river=river)
                response = self.client.post(URL, json=payload, headers=self.headers)
                self.assertEqual(response.status_code, 422)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), full)

    def test_constellations_merge_without_changing_legacy_snapshots(self):
        previous = dict(EMPTY, best=145, stars=ratings(3), days=["2024-04-09"])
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
        self.assertEqual(MAX_WORDS, 4 * MISSIONS + 18)
        days = [(date(2024, 1, 1) + timedelta(days=i)).isoformat() for i in range(366)]
        words = {
            chr(97 + i // 26) + chr(97 + i % 26): {"at": i + 1, "box": 3}
            for i in range(MAX_WORDS + 1)
        }
        sky = {"words": words, "charts": dict.fromkeys(days, 0)}
        for invalid in (dict(sky, charts={}), dict(sky, words={})):
            response = self.client.post(URL, headers=self.headers, json=dict(EMPTY, sky=invalid))
            self.assertEqual(response.status_code, 422)
        items = list(words.items())
        charts = dict.fromkeys(days[:-1], 0)
        previous = dict(EMPTY, stars=[0] * 16, sky={"words": dict(items[:66]), "charts": charts})
        self.assertEqual(self.sync(previous)["sky"], previous["sky"])
        for width in JOURNEY_SIZES[1:]:
            with self.subTest(width=width):
                # Nas versões até 47 fases o teto não previa os termos extras da abertura.
                limit = (3 if width <= 47 else 4) * width + 18
                start = len(previous["sky"]["words"])
                extra = {"words": dict(items[start:limit]), "charts": {}}
                current = {"words": dict(items[:limit]), "charts": charts}
                self.assertEqual(self.sync(dict(EMPTY, sky=extra))["sky"], current)
                self.assertEqual(self.sync(previous)["sky"], current)
                previous = dict(EMPTY, stars=[0] * width, sky=current)
                self.assertEqual(self.sync(previous)["sky"], current)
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
            dict(EMPTY, stars=ratings(1, 2), days=["2024-03-01"]),
            dict(EMPTY, best=100_000),
        ]
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(self.sync, snapshots))
        merged = self.client.get(URL, headers=self.headers).json()
        self.assertEqual(merged["stars"], ratings(3, 2))
        self.assertEqual(merged["days"], ["2024-02-29", "2024-03-01"])
        self.assertEqual(merged["best"], 100_000)
