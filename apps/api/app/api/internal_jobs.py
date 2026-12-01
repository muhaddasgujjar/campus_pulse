"""POST /internal/jobs/daily (OPS-3), called once a day by .github/workflows/jobs.yml.

Protected by the X-Internal-Jobs-Secret header (INTERNAL_JOBS_SECRET, compared in constant
time). Without the setting the endpoint does not exist for callers (404), so a forgotten
secret never leaves it open.
"""

import hmac
from datetime import UTC, datetime
from typing import Annotated, Any

from fastapi import APIRouter, Depends, Header, HTTPException, status

from app.api.deps import Session, chat_services
from app.core.logging import get_logger
from app.services import jobs
from app.services.chat import ChatServices

router = APIRouter(prefix="/internal/jobs", tags=["ops"], include_in_schema=False)
log = get_logger("jobs")
Services = Annotated[ChatServices, Depends(chat_services)]


@router.post("/daily")
async def daily(
    services: Services,
    session: Session,
    x_internal_jobs_secret: Annotated[str | None, Header()] = None,
) -> dict[str, Any]:
    expected = services.settings.internal_jobs_secret
    if expected is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    given = (x_internal_jobs_secret or "").encode()
    if not hmac.compare_digest(given, expected.get_secret_value().encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "bad jobs secret")

    now = datetime.now(UTC)
    report = await jobs.run_daily(
        session,
        now=now,
        today=services.today(now),
        retention_days=services.settings.chat_retention_days,
        database_limit_mb=services.settings.database_limit_mb,
    )
    await session.commit()
    body = report.as_dict()
    log.info("daily_jobs", **{k: v for k, v in body.items() if k != "institutions"})
    for alert in report.alerts:
        log.warning("daily_jobs_alert", alert=alert)
    return body
