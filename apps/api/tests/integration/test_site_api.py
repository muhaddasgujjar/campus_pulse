"""Website endpoints: office contacts (Contact page) and the missing-question form."""

from collections.abc import AsyncIterator

import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UnansweredQuery
from app.main import create_app
from app.services.chat import ChatServices
from app.services.embeddings import FakeEmbedder
from app.services.ratelimit import MemoryRateLimiter
from tests.conftest import make_settings, running_client
from tests.integration.test_chat_turns import make_services, seeded

pytestmark = pytest.mark.integration
__all__ = ["seeded"]


@pytest.fixture
def services(db_session: AsyncSession, seeded: FakeEmbedder) -> ChatServices:
    return make_services(db_session, seeded)


@pytest.fixture
async def api(services: ChatServices) -> AsyncIterator[httpx.AsyncClient]:
    app = create_app(make_settings())
    async with running_client(app) as client:
        app.state.chat = services
        yield client


async def test_offices_come_from_the_seeded_table(api: httpx.AsyncClient) -> None:
    response = await api.get("/api/offices")
    assert response.status_code == 200
    offices = {o["name"]: o for o in response.json()}
    assert "Admission Office" in offices
    admission = offices["Admission Office"]
    assert admission["phones"] and admission["hours"]
    assert admission["last_verified"]


async def test_missing_question_is_redacted_and_queued(
    api: httpx.AsyncClient, db_session: AsyncSession
) -> None:
    response = await api.post(
        "/api/missing-question",
        json={"topic": "fees", "question": "Is there a hostel? my number is 0300-1234567"},
    )
    assert response.status_code == 204
    rows = (
        (
            await db_session.execute(
                select(UnansweredQuery).where(UnansweredQuery.reason == "contact_form:fees")
            )
        )
        .scalars()
        .all()
    )
    assert len(rows) == 1
    assert "0300-1234567" not in rows[0].query
    assert "hostel" in rows[0].query
    assert rows[0].conversation_id is None


@pytest.mark.parametrize(
    "body",
    [
        {"topic": "fees", "question": ""},
        {"topic": "fees", "question": "x" * 1001},
        {"topic": "sports", "question": "Is there a gym?"},
        {"topic": "fees", "question": "   \n   "},
    ],
)
async def test_invalid_missing_questions_are_rejected(
    api: httpx.AsyncClient, body: dict[str, str]
) -> None:
    response = await api.post("/api/missing-question", json=body)
    assert response.status_code == 422


async def test_missing_question_is_rate_limited(
    api: httpx.AsyncClient, services: ChatServices
) -> None:
    services.rate_limiter = MemoryRateLimiter(limit=1, window_seconds=60)
    first = await api.post("/api/missing-question", json={"question": "Is there a gym?"})
    second = await api.post("/api/missing-question", json={"question": "Is there a pool?"})
    assert first.status_code == 204
    assert second.status_code == 429
