"""Distribuição de produção em um só domínio. A API isolada continua em api.main."""

import mimetypes
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from api.config import validate_runtime_config
from api.database import initialize_database
from api.routes import api_router
from api.routes.health import router as health_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_runtime_config()
    initialize_database()
    yield


def build_app(directory: Path) -> FastAPI:
    # A imagem slim de produção pode não ter a tabela de tipos MIME do sistema.
    mimetypes.add_type("image/webp", ".webp")
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.include_router(api_router, prefix="/api")
    app.include_router(health_router)

    @app.get("/")
    @app.get("/auth")
    @app.get("/santuario")
    @app.get("/jogar")
    @app.get("/read")
    @app.get("/review")
    def index():
        return FileResponse(directory / "index.html", headers={
            "Cache-Control": "no-cache",
            "Content-Security-Policy": (
                "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
                "media-src 'self' blob:; worker-src 'self' blob:; base-uri 'none'; "
                "frame-ancestors 'none'; object-src 'none'; form-action 'self'"
            ),
            "Permissions-Policy": "microphone=(self), camera=(), geolocation=()",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })

    # StaticFiles also handles byte ranges for the pronunciation clips.
    app.mount("/", StaticFiles(directory=directory, check_dir=False))
    return app


app = build_app(Path(__file__).resolve().parents[1] / "frontend" / "dist")
