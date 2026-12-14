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
