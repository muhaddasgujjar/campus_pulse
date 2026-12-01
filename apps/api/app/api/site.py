"""Public endpoints for the website pages (redesign approved 2026-12-01).

- GET /api/offices: office contacts for the Contact page, read from the same `offices` table
  the chat uses (rule 1: no LGU facts are typed into the web app).
- POST /api/missing-question: "Didn't find your answer?" form. The question is redacted (rule 6)
  and lands in the existing unanswered-questions queue for staff (DATA-7); nothing else is
  stored (no name, email or IP).
"""

import datetime as dt
import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select

from app.api.deps import Session, chat_services, institution_id
from app.core.redact import redact
from app.db.models import Office
from app.db.repositories.agent_log import log_unanswered
from app.services.chat import ChatServices

router = APIRouter(prefix="/api", tags=["site"])
Services = Annotated[ChatServices, Depends(chat_services)]
Institution = Annotated[uuid.UUID, Depends(institution_id)]

Topic = Literal["admissions", "fees", "exams", "other"]


class OfficeOut(BaseModel):
    id: uuid.UUID
    name: str
    phones: list[str]
    email: str | None
    hours: str | None
    location: str | None
    topics: list[str]
    last_verified: dt.date | None


class MissingQuestionIn(BaseModel):
    topic: Topic = "other"
    question: str = Field(min_length=3, max_length=1000)


@router.get("/offices", response_model=list[OfficeOut])
async def offices(session: Session, inst: Institution) -> list[OfficeOut]:
    rows = await session.execute(
        select(Office).where(Office.institution_id == inst).order_by(Office.name)
    )
    return [
        OfficeOut(
            id=o.id,
            name=o.name,
            phones=list(o.phones or []),
            email=o.email,
            hours=o.hours,
            location=o.location,
            topics=list(o.topics or []),
            last_verified=o.last_verified,
        )
        for o in rows.scalars()
    ]


@router.post("/missing-question", status_code=status.HTTP_204_NO_CONTENT)
async def missing_question(
    body: MissingQuestionIn,
    request: Request,
    services: Services,
    session: Session,
    inst: Institution,
) -> Response:
    client = request.client.host if request.client else "unknown"
    if not (await services.rate_limiter.hit(f"missing:{client}")).allowed:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "too many requests")
    text = " ".join(body.question.split())
    if len(text) < 3:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "question is empty")
    await log_unanswered(session, inst, redact(text), f"contact_form:{body.topic}", None)
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
