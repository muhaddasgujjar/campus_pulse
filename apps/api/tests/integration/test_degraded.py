"""Degraded modes (OPS-5, Architectural.md Section 14), end to end with the seed data.

Covered elsewhere: one LLM provider down (test_agent_graph), quota falls through to the next
provider (test_llm_providers), Redis down (test_chat_stores, test_health), no database at all
(test_chat_ws), Render cold start "waking" state (web tests/chat/socket.test.ts).
Live fetch is not built (Should, not started), so it has no degraded mode yet.
"""

from typing import Any

import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.embeddings import FakeEmbedder
from app.services.llm import FakeLLM
from app.services.llm.base import LLMQuotaError, LLMResult, ModelTier
from tests.integration.test_agent_graph import ask, embedder, plan_json

pytestmark = pytest.mark.integration
__all__ = ["embedder"]


class OverQuota(FakeLLM):
    """Every call is refused as over quota (the free tier ran out for the day)."""

    async def generate(
        self,
        prompt: str,
        model_tier: ModelTier,
        json_schema: dict[str, Any] | None = None,
        system: str | None = None,
    ) -> LLMResult:
        self.calls.append((model_tier, prompt))
        raise LLMQuotaError("daily quota reached")


async def test_llm_quota_exceeded_still_answers_exact_data_from_templates(
    db_session: AsyncSession, embedder: FakeEmbedder
) -> None:
    llm = OverQuota()
    result = await ask(db_session, embedder, "Why is the BSCS fee what it is?", llm=llm)
    assert "7,744" in result.answer  # from the fees table, not the LLM
    assert result.mode in ("template", "extractive")


async def test_llm_quota_exceeded_on_a_knowledge_question_quotes_the_approved_entry(
    db_session: AsyncSession, embedder: FakeEmbedder
) -> None:
    result = await ask(
        db_session, embedder, "Can F.A students do computer science? Explain.", llm=OverQuota()
    )
    assert "not eligible for Computer Science programs" in result.answer
    assert result.mode == "extractive"


async def test_llm_quota_exceeded_never_invents_an_answer(
    db_session: AsyncSession, embedder: FakeEmbedder
) -> None:
    result = await ask(db_session, embedder, "Does LGU have an aquatics centre?", llm=OverQuota())
    assert result.fallback


async def test_quota_after_a_good_plan_falls_back_to_templates_for_the_answer(
    db_session: AsyncSession, embedder: FakeEmbedder
) -> None:
    """Quota runs out between the planner and the composer (call 1 works, call 2 refused)."""

    class QuotaOnSecondCall(FakeLLM):
        async def generate(
            self,
            prompt: str,
            model_tier: ModelTier,
            json_schema: dict[str, Any] | None = None,
            system: str | None = None,
        ) -> LLMResult:
            if self.calls:
                self.calls.append((model_tier, prompt))
                raise LLMQuotaError("daily quota reached")
            return await super().generate(prompt, model_tier, json_schema, system)

    llm = QuotaOnSecondCall(
        [plan_json(intent="structured", tool="get_fee", args={"program_group": "BSCS"})]
    )
    result = await ask(db_session, embedder, "Compare the BSCS fee with last year", llm=llm)
    assert "7,744" in result.answer and not result.fallback
