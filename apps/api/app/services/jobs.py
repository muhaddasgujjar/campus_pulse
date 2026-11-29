"""Daily maintenance (OPS-3, Architectural.md Section 13), run by POST /internal/jobs/daily.

GitHub Actions calls the endpoint once a day. One run:
1. retention purge: conversations with no message in the last CHAT_RETENTION_DAYS are deleted
   (messages and feedback cascade). Unanswered-question rows are already redacted and stay;
2. expiry reminders: counts approved content that has expired or expires within 14 days.
   Reminders stay in-app (dashboard "Needs attention"); the zero-cost stack sends no email;
3. usage rollup: yesterday's totals from usage_daily (written on every turn) for the job log;
4. database size against the free plan (500 MB) with an alert at 80 %;
5. keep-alive: the queries above are real database traffic, so Supabase does not pause the
   project after 7 idle days.

An alert makes the GitHub workflow fail, and GitHub emails the repository owner: the free
alert channel, no extra service.
"""

import uuid
from dataclasses import asdict, dataclass, field
from datetime import date, datetime, timedelta

from sqlalchemy import delete, exists, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Conversation, Institution, Message, UsageDaily
from app.services import monitoring

ALERT_AT_FRACTION = 0.8


@dataclass
class InstitutionReport:
    slug: str
    conversations_purged: int
    review_expired: int
    review_due_soon: int
    yesterday: dict[str, int]


@dataclass
class DailyReport:
    ran_at: str
    retention_days: int
    database_mb: float
    database_limit_mb: int
    institutions: list[InstitutionReport] = field(default_factory=list)
    alerts: list[str] = field(default_factory=list)

    def as_dict(self) -> dict[str, object]:
        return asdict(self)


async def purge_old_conversations(
    session: AsyncSession, institution_id: uuid.UUID, cutoff: datetime
) -> int:
    """Delete conversations started before `cutoff` with no message since then."""
    recent = exists().where(
        Message.conversation_id == Conversation.id, Message.created_at >= cutoff
    )
    result = await session.execute(
        delete(Conversation)
        .where(
            Conversation.institution_id == institution_id,
            Conversation.created_at < cutoff,
            ~recent,
        )
        .returning(Conversation.id)
    )
    return len(result.all())


async def usage_for(session: AsyncSession, institution_id: uuid.UUID, day: date) -> dict[str, int]:
    row = await session.scalar(
        select(UsageDaily).where(UsageDaily.institution_id == institution_id, UsageDaily.day == day)
    )
    names = ("llm_calls", "embed_calls", "cache_hits", "fallbacks")
    return {name: int(getattr(row, name) or 0) if row else 0 for name in names}


async def database_mb(session: AsyncSession) -> float:
    size = await session.scalar(text("select pg_database_size(current_database())"))
    return round(int(size or 0) / (1024 * 1024), 1)


async def run_daily(
    session: AsyncSession,
    *,
    now: datetime,
    today: date,
    retention_days: int,
    database_limit_mb: int,
) -> DailyReport:
    """Run every job for every institution. The caller commits."""
    cutoff = now - timedelta(days=retention_days)
    size = await database_mb(session)
    report = DailyReport(
        ran_at=now.isoformat(),
        retention_days=retention_days,
        database_mb=size,
        database_limit_mb=database_limit_mb,
    )
    institutions = (await session.execute(select(Institution.id, Institution.slug))).all()
    for institution_id, slug in institutions:
        purged = await purge_old_conversations(session, institution_id, cutoff)
        review = await monitoring.needs_review(session, institution_id, today)
        expired = sum(1 for item in review if item.expired)
        report.institutions.append(
            InstitutionReport(
                slug=slug,
                conversations_purged=purged,
                review_expired=expired,
                review_due_soon=len(review) - expired,
                yesterday=await usage_for(session, institution_id, today - timedelta(days=1)),
            )
        )
    if size >= database_limit_mb * ALERT_AT_FRACTION:
        report.alerts.append(
            f"database is {size} MB of {database_limit_mb} MB "
            f"({round(100 * size / database_limit_mb)} %): purge old data or shorten retention"
        )
    return report
