from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from fastapi.testclient import TestClient

from api.web import build_app


class WebTests(TestCase):
    def test_spa_only_for_known_paths_and_no_public_source(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_text("BibleLingo", encoding="utf-8")
            (root / "clip.mp3").write_bytes(b"abcdef")
            client = TestClient(build_app(root))
            for path in ("/", "/jogar?modo=estrelas", "/santuario", "/auth", "/review", "/read"):
                response = client.get(path)
                self.assertEqual(response.text, "BibleLingo")
                self.assertIn("microphone=(self)", response.headers["permissions-policy"])
            self.assertEqual(client.get("/api/v1/chapters/psalms/23").status_code, 200)
            self.assertEqual(client.get("/health").json()["status"], "ok")
            self.assertEqual(client.get("/api/v1/me").status_code, 401)
            for path in ("/api/not-found", "/.env", "/data/biblelingo.db", "/assets/gone.js"):
                self.assertEqual(client.get(path).status_code, 404)
            response = client.get("/clip.mp3", headers={"Range": "bytes=1-3"})
            self.assertEqual(response.status_code, 206)
            self.assertEqual(response.content, b"bcd")

    def test_game_assets_have_explicit_media_types(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "game").mkdir()
            (root / "game/night.webp").write_bytes(b"RIFF")
            (root / "app.webmanifest").write_text("{}", encoding="utf-8")
            client = TestClient(build_app(root))
            for path, expected in (
                ("/game/night.webp", "image/webp"),
                ("/app.webmanifest", "application/manifest+json"),
            ):
                response = client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.headers["content-type"], expected)
