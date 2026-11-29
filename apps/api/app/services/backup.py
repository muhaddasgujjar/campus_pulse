"""Export all data and restore it into a fresh database (OPS-4; the Supabase free plan has no
automatic backups, Architectural.md Section 13).

The export is a zip with `manifest.json` plus one `<table>.json` (exact rows, used by restore)
and one `<table>.csv` (for people and spreadsheets) per table, for one institution.

Not exported, on purpose:
- conversations, messages, feedback and student profiles: private student data with a 60-day
  retention (PRIV-1, D11). A restore starts with no chat history;
- chunks: rebuilt from kb_entries and documents by `app.cli reindex` after a restore.

Restore inserts the rows in foreign-key order into a migrated database that does not have
the institution yet. In a fresh Supabase project `profiles.id` must exist in `auth.users`:
profiles without an account are skipped and the content links to them (owner_id,
approved_by) are cleared. Names stay in `owner_name` and in the audit log's `actor_label`.
"""

import csv
import io
import json
import uuid
import zipfile
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, time
from decimal import Decimal
from typing import Any

from sqlalchemy import Table, insert, select, text
from sqlalchemy import types as sa_types
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    AuditLog,
    Department,
    Document,
    Faculty,
    Fee,
    Institution,
    KbEntry,
    KeyDate,
    LiveSource,
    Office,
    Profile,
    Timetable,
    UnansweredQuery,
    UsageDaily,
)
from app.db.models.base import Base

FORMAT = "campus-pulse-export"
FORMAT_VERSION = 1

# Foreign-key order: every table comes after the tables it points to.
TABLES: tuple[type[Base], ...] = (
    Institution,
    Department,
    Office,
    Profile,
    KbEntry,
    Document,
    Faculty,
    Timetable,
    Fee,
    KeyDate,
    LiveSource,
    UnansweredQuery,
    UsageDaily,
    AuditLog,
)
PROFILE_LINKS: tuple[tuple[type[KbEntry] | type[Document], str], ...] = (
    (KbEntry, "owner_id"),
    (KbEntry, "approved_by"),
    (Document, "owner_id"),
    (Document, "approved_by"),
)


class RestoreError(ValueError):
    """The file is not an export, or the database is not empty for this institution."""


def _table(model: type[Base]) -> Table:
    table = model.__table__
    assert isinstance(table, Table)
    return table


def _jsonable(value: Any) -> Any:
    if isinstance(value, datetime | date | time):
        return value.isoformat()
    if isinstance(value, uuid.UUID):
        return str(value)
    if isinstance(value, Decimal):
        return str(value)
    return value


def _csv_cell(value: Any) -> str:
    value = _jsonable(value)
    if value is None:
        return ""
    if isinstance(value, dict | list):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


async def _rows(
    session: AsyncSession, model: type[Base], institution_id: uuid.UUID
) -> list[dict[str, Any]]:
    table = _table(model)
    stmt = select(table)
    if model is Institution:
        stmt = stmt.where(table.c.id == institution_id)
    else:
        stmt = stmt.where(table.c.institution_id == institution_id)
    if model is Profile:
        stmt = stmt.where(table.c.role != "student")  # students: private (D11)
    if "created_at" in table.c:
        stmt = stmt.order_by(table.c.created_at)
    rows = [dict(row) for row in (await session.execute(stmt)).mappings()]
    if model is UnansweredQuery:
        for row in rows:
            row["conversation_id"] = None  # conversations are not exported
    return rows


async def export_zip(
    session: AsyncSession, institution_id: uuid.UUID
) -> tuple[bytes, dict[str, int]]:
    """Every exported table for one institution as a zip, and the row count per table."""
    counts: dict[str, int] = {}
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for model in TABLES:
            table = _table(model)
            rows = await _rows(session, model, institution_id)
            counts[table.name] = len(rows)
            archive.writestr(
                f"{table.name}.json",
                json.dumps(
                    [{k: _jsonable(v) for k, v in r.items()} for r in rows],
                    ensure_ascii=False,
                    indent=1,
                ),
            )
            sheet = io.StringIO()
            writer = csv.writer(sheet)
            columns = list(table.c.keys())
            writer.writerow(columns)
            for row in rows:
                writer.writerow([_csv_cell(row.get(name)) for name in columns])
            archive.writestr(f"{table.name}.csv", "\ufeff" + sheet.getvalue())  # BOM: Excel UTF-8
        archive.writestr(
            "manifest.json",
            json.dumps(
                {
                    "format": FORMAT,
                    "version": FORMAT_VERSION,
                    "exported_at": datetime.now(UTC).isoformat(),
                    "tables": counts,
                    "not_included": [
                        "conversations",
                        "messages",
                        "feedback",
                        "student profiles",
                        "chunks",
                    ],
                },
                indent=1,
            ),
        )
    return buffer.getvalue(), counts


def _parse(column_type: sa_types.TypeEngine[Any], value: Any) -> Any:
    if value is None:
        return None
    if isinstance(column_type, sa_types.DateTime):
        return datetime.fromisoformat(value)
    if isinstance(column_type, sa_types.Date):
        return date.fromisoformat(value)
    if isinstance(column_type, sa_types.Time):
        return time.fromisoformat(value)
    if isinstance(column_type, sa_types.Uuid):
        return uuid.UUID(value)
    if isinstance(column_type, sa_types.Numeric) and not isinstance(column_type, sa_types.Float):
        return Decimal(str(value))
    return value


@dataclass
class RestoreReport:
    tables: dict[str, int] = field(default_factory=dict)
    profiles_skipped: list[str] = field(default_factory=list)


async def _auth_user_ids(session: AsyncSession) -> set[uuid.UUID] | None:
    """Ids in Supabase auth.users, or None where that schema does not exist (plain Postgres)."""
    if await session.scalar(text("select to_regclass('auth.users')")) is None:
        return None
    return set((await session.execute(text("select id from auth.users"))).scalars())


async def restore_zip(session: AsyncSession, data: bytes) -> RestoreReport:
    """Insert an export into this database. The caller commits (or rolls back on error)."""
    try:
        archive = zipfile.ZipFile(io.BytesIO(data))
        manifest = json.loads(archive.read("manifest.json"))
    except (zipfile.BadZipFile, KeyError, json.JSONDecodeError) as exc:
        raise RestoreError("not a Campus Pulse export (no manifest.json)") from exc
    if manifest.get("format") != FORMAT or manifest.get("version") != FORMAT_VERSION:
        raise RestoreError(
            f"unsupported export format {manifest.get('format')!r} v{manifest.get('version')}"
        )

    loaded = {_table(m).name: json.loads(archive.read(f"{_table(m).name}.json")) for m in TABLES}
    institutions = loaded["institutions"]
    if len(institutions) != 1:
        raise RestoreError("the export must hold exactly one institution")
    slug = institutions[0]["slug"]
    if await session.scalar(select(Institution.id).where(Institution.slug == slug)) is not None:
        raise RestoreError(
            f"institution {slug!r} already exists here: restore into a fresh database"
        )

    report = RestoreReport()
    known = await _auth_user_ids(session)
    dropped: set[str] = set()
    for model in TABLES:
        table = _table(model)
        rows = loaded[table.name]
        if model is Profile and known is not None:
            keep = [r for r in rows if uuid.UUID(r["id"]) in known]
            dropped = {r["id"] for r in rows} - {r["id"] for r in keep}
            report.profiles_skipped = sorted(
                r["email"] or r["id"] for r in rows if r["id"] in dropped
            )
            rows = keep
        if dropped and model in (KbEntry, Document):
            for row in rows:
                for link_model, column in PROFILE_LINKS:
                    if link_model is model and row.get(column) in dropped:
                        row[column] = None
        parsed = [
            {
                name: _parse(table.c[name].type, value)
                for name, value in row.items()
                if name in table.c
            }
            for row in rows
        ]
        if parsed:
            await session.execute(insert(table), parsed)
        report.tables[table.name] = len(parsed)
    return report
