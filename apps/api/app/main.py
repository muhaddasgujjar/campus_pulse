"""FastAPI application factory and ASGI entry point (`uvicorn app.main:app`)."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import asyncpg
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import InterfaceError, OperationalError

from app.api import (
    account,
    admin_content,
    admin_people,
    admin_tables,
    chat,
    chat_ws,
    health,
    internal_jobs,
    public,
    site,
    voice,
)
from app.core.auth import TokenVerifier
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging, get_logger
from app.core.middleware import RequestContextMiddleware, SecurityHeadersMiddleware
from app.core.redis import create_redis
from app.db.session import create_engine
from app.services.chat import build_chat_services
from app.services.users import build_auth_admin


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)
    log = get_logger("app")

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        # Clients are created lazily and only when configured, so the app starts with no
        # cloud services at all (local dev, CI, Render cold start).
        app.state.db_engine = (
            create_engine(settings.database_url) if settings.database_url else None
        )
        app.state.redis = create_redis(settings)
        app.state.chat = build_chat_services(settings, app.state.db_engine, app.state.redis)
        log.info(
            "startup",
            env=settings.app_env,
            institution=settings.institution_slug,
            database="configured" if app.state.db_engine else "not_configured",
            redis="configured" if app.state.redis else "not_configured",
        )
        try:
            yield
        finally:
            if app.state.redis is not None:
                await app.state.redis.aclose()
            if app.state.db_engine is not None:
                await app.state.db_engine.dispose()

    app = FastAPI(
        title="Campus Pulse AI API",
        version="0.1.0",
        lifespan=lifespan,
        docs_url="/docs" if settings.app_env != "prod" else None,
        redoc_url=None,
    )
    app.dependency_overrides[get_settings] = lambda: settings

    # Database unreachable (Supabase paused, network, pooler full): a clear 503 instead of a
    # 500. Handled inside the CORS middleware, so the browser sees the message and not a
    # "CORS error" (OPS-5, Architectural.md Section 14).
    async def database_unavailable(request: Request, exc: Exception) -> JSONResponse:
        log.error("database_unavailable", path=request.url.path, error=type(exc).__name__)
        return JSONResponse(
            {
                "detail": "The database is unavailable right now (it may be paused). "
                "Please try again in a minute."
            },
            status_code=503,
            headers={"Retry-After": "60"},
        )

    for error in (
        OperationalError,
        InterfaceError,
        asyncpg.PostgresConnectionError,
        asyncpg.InterfaceError,
        ConnectionError,
        TimeoutError,
    ):
        app.add_exception_handler(error, database_unavailable)
    app.state.auth = TokenVerifier(settings)
    app.state.auth_admin = build_auth_admin(settings)

    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
        )
    app.add_middleware(SecurityHeadersMiddleware, production=settings.app_env == "prod")
    app.add_middleware(RequestContextMiddleware)

    app.include_router(health.router)
    app.include_router(public.router)
    app.include_router(chat.router)
    app.include_router(voice.router)
    app.include_router(chat_ws.router)
    app.include_router(account.router)
    app.include_router(site.router)
    app.include_router(admin_content.router)
    app.include_router(admin_tables.router)
    app.include_router(admin_people.router)
    app.include_router(internal_jobs.router)
    return app


app = create_app()
