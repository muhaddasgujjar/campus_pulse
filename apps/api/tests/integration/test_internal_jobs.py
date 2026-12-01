"""POST /internal/jobs/daily (OPS-3): secret check, retention purge, expiry counts, usage
rollup, database size alert. Runs on the rolled-back test database."""

import uuid
from collections.abc import AsyncIterator
from datetime import UTC, date, datetime, timedelta

import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Conversation, KbEntry, Message, UsageDaily
from app.main import create_app
from app.services import jobs
from app.services.chat import ChatServices
from app.services.content_admin import institution_id_for
from app.services.embeddings import FakeEmbedder
from tests.conftest import make_settings, running_client
from tests.integration.test_chat_turns import make_services, seeded

pytestmark = pytest.mark.integration
__all__ = ["seeded"]

SECRET = "jobs-secret-for-tests-only"
NOW = datetime(2026, 11, 29, 3, 0, tzinfo=UTC)


@pytest.fixture
def services(db_session: AsyncSession, seeded: FakeEmbedder) -> ChatServices:
    return make_services(db_session, seeded, internal_jobs_secret=SECRET)


@pytest.fixture
async def api(services: ChatServices) -> AsyncIterator[httpx.AsyncClient]:
    app = create_app(make_settings(internal_jobs_secret=SECRET))
    async with running_client(app) as client:
        app.state.chat = services
        yield client


async def conversation(
    session: AsyncSession, started: datetime, last_message: datetime | None
) -> uuid.UUID:
    inst = await institution_id_for(session, "lgu")
    conv = Conversation(institution_id=inst, created_at=started)
    session.add(conv)
    await session.flush()
    if last_message is not None:
        session.add(
            Message(conversation_id=conv.id, role="user", content="hello", created_at=last_message)
        )
        await session.flush()
    return conv.id


async def test_the_secret_is_required(api: httpx.AsyncClient) -> None:
    assert (await api.post("/internal/jobs/daily")).status_code == 401
    wrong = await api.post("/internal/jobs/daily", headers={"X-Internal-Jobs-Secret": "nope"})
    assert wrong.status_code == 401


async def test_without_a_configured_secret_the_endpoint_is_hidden(
    db_session: AsyncSession, seeded: FakeEmbedder
) -> None:
    app = create_app(make_settings())
    async with running_client(app) as client:
        app.state.chat = make_services(db_session, seeded)
        response = await client.post("/internal/jobs/daily", headers={"X-Internal-Jobs-Secret": ""})
    assert response.status_code == 404


async def test_a_run_reports_every_job(api: httpx.AsyncClient) -> None:
    response = await api.post("/internal/jobs/daily", headers={"X-Internal-Jobs-Secret": SECRET})
    assert response.status_code == 200
    body = response.json()
    assert body["retention_days"] == 60
    assert body["database_limit_mb"] == 500
    assert body["database_mb"] > 0
    assert body["alerts"] == []
    lgu = next(i for i in body["institutions"] if i["slug"] == "lgu")
    assert set(lgu) == {
        "slug",
        "conversations_purged",
        "review_expired",
        "review_due_soon",
        "yesterday",
    }


async def test_retention_deletes_only_idle_old_conversations(
    db_session: AsyncSession, seeded: FakeEmbedder
) -> None:
    old = NOW - timedelta(days=90)
    idle = await conversation(db_session, old, old)
    still_used = await conversation(db_session, old, NOW - timedelta(days=2))
    empty_old = await conversation(db_session, old, None)
    recent = await conversation(db_session, NOW - timedelta(days=5), NOW - timedelta(days=5))

    report = await jobs.run_daily(
        db_session, now=NOW, today=NOW.date(), retention_days=60, database_limit_mb=500
    )

    left = set((await db_session.execute(select(Conversation.id))).scalars())
    assert idle not in left and empty_old not in left
    assert still_used in left and recent in left
    lgu = next(i for i in report.institutions if i.slug == "lgu")
    assert lgu.conversations_purged >= 2
    # messages of the purged conversation went with it (cascade)
    assert (
        await db_session.scalar(select(Message.id).where(Message.conversation_id == idle))
    ) is None


async def test_expiring_content_and_yesterdays_usage_are_counted(
    db_session: AsyncSession, seeded: FakeEmbedder
) -> None:
    inst = await institution_id_for(db_session, "lgu")
    today = date(2026, 11, 29)
    for title, expires in (
        ("Expired note", today - timedelta(days=1)),
        ("Soon note", today + timedelta(days=3)),
    ):
        db_session.add(
            KbEntry(
                institution_id=inst, title=title, answer="Test answer.", category="test",
                status="approved", last_verified=today - timedelta(days=30), expires_at=expires,
            )
        )  # fmt: skip
    db_session.add(
        UsageDaily(day=today - timedelta(days=1), institution_id=inst, llm_calls=7, fallbacks=2)
    )
    await db_session.flush()

    report = await jobs.run_daily(
        db_session, now=NOW, today=today, retention_days=60, database_limit_mb=500
    )

    lgu = next(i for i in report.institutions if i.slug == "lgu")
    assert lgu.review_expired >= 1
    assert lgu.review_due_soon >= 1
    assert lgu.yesterday["llm_calls"] == 7 and lgu.yesterday["fallbacks"] == 2


async def test_the_size_alert_fires_at_80_percent(
    db_session: AsyncSession, seeded: FakeEmbedder
) -> None:
    size = await jobs.database_mb(db_session)
    near_full = await jobs.run_daily(
        db_session,
        now=NOW,
        today=NOW.date(),
        retention_days=60,
        database_limit_mb=max(1, int(size / 0.9)),
    )
    assert near_full.alerts and "purge old data" in near_full.alerts[0]
    roomy = await jobs.run_daily(
        db_session,
        now=NOW,
        today=NOW.date(),
        retention_days=60,
        database_limit_mb=int(size * 10) + 10,
    )
    assert roomy.alerts == []
