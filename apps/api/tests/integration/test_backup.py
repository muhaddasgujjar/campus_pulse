"""Export all data and restore it (OPS-4): the admin endpoint and its RBAC, the zip contents,
and a full round trip (export, wipe the institution, restore, compare every row)."""

import io
import json
import uuid
import zipfile
from typing import Any

import httpx
import pytest
from sqlalchemy import delete, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import AuditLog, Conversation, Institution, KbEntry, Profile
from app.services import backup
from app.services.content_admin import institution_id_for
from tests.integration.test_admin_api import People, api, offices, people, seeded, services

pytestmark = pytest.mark.integration
__all__ = ["api", "offices", "people", "seeded", "services"]


async def snapshot(session: AsyncSession, inst: uuid.UUID) -> dict[str, list[dict[str, Any]]]:
    found: dict[str, list[dict[str, Any]]] = {}
    for model in backup.TABLES:
        rows = await backup._rows(session, model, inst)
        found[backup._table(model).name] = sorted(
            ({k: backup._jsonable(v) for k, v in r.items()} for r in rows),
            key=lambda r: json.dumps(r, sort_keys=True, default=str),
        )
    return found


async def test_only_admins_can_export(api: httpx.AsyncClient, people: People) -> None:
    for who in ("anonymous", "student", "staff"):
        response = await api.get("/api/admin/export", headers=people.headers(who))
        assert response.status_code in (401, 403), who


async def test_the_export_is_a_zip_of_json_and_csv_and_is_audited(
    api: httpx.AsyncClient, people: People, db_session: AsyncSession
) -> None:
    response = await api.get("/api/admin/export", headers=people.headers("admin"))
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/zip"
    assert "attachment" in response.headers["content-disposition"]
    archive = zipfile.ZipFile(io.BytesIO(response.content))
    names = set(archive.namelist())
    assert "manifest.json" in names
    for model in backup.TABLES:
        table = backup._table(model).name
        assert {f"{table}.json", f"{table}.csv"} <= names
    for private in ("conversations", "messages", "feedback", "chunks"):
        assert f"{private}.json" not in names
    manifest = json.loads(archive.read("manifest.json"))
    assert manifest["format"] == backup.FORMAT and manifest["tables"]["kb_entries"] > 0
    profiles = json.loads(archive.read("profiles.json"))
    assert profiles and all(p["role"] != "student" for p in profiles)
    audit = await db_session.scalar(select(AuditLog).where(AuditLog.action == "export"))
    assert (
        audit is not None and audit.diff["tables"]["kb_entries"] == manifest["tables"]["kb_entries"]
    )


async def test_a_round_trip_restores_every_row(db_session: AsyncSession, people: People) -> None:
    inst = await institution_id_for(db_session, "lgu")
    db_session.add(Conversation(institution_id=inst))  # private: not exported
    await db_session.flush()
    before = await snapshot(db_session, inst)
    data, counts = await backup.export_zip(db_session, inst)
    assert counts["offices"] > 0 and counts["profiles"] == 3

    await db_session.execute(delete(Institution).where(Institution.id == inst))  # cascades
    await db_session.flush()
    assert await db_session.scalar(select(KbEntry.id).limit(1)) is None

    report = await backup.restore_zip(db_session, data)
    await db_session.flush()

    assert report.tables == counts and report.profiles_skipped == []
    assert await snapshot(db_session, inst) == before
    assert (
        await db_session.scalar(select(Conversation.id).where(Conversation.institution_id == inst))
        is None
    )


async def test_restore_refuses_a_database_that_has_the_institution(
    db_session: AsyncSession, people: People
) -> None:
    data, _ = await backup.export_zip(db_session, await institution_id_for(db_session, "lgu"))
    with pytest.raises(backup.RestoreError, match="already exists"):
        await backup.restore_zip(db_session, data)


async def test_restore_refuses_other_files(db_session: AsyncSession) -> None:
    with pytest.raises(backup.RestoreError):
        await backup.restore_zip(db_session, b"not a zip")
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr("manifest.json", json.dumps({"format": "other", "version": 1}))
    with pytest.raises(backup.RestoreError, match="unsupported"):
        await backup.restore_zip(db_session, buffer.getvalue())


async def test_supabase_profiles_without_an_account_are_skipped_and_unlinked(
    db_session: AsyncSession, people: People
) -> None:
    """In a fresh Supabase project profiles.id must exist in auth.users."""
    inst = await institution_id_for(db_session, "lgu")
    entry = await db_session.scalar(select(KbEntry).where(KbEntry.institution_id == inst).limit(1))
    assert entry is not None
    entry.owner_id = people.ids["staff"]
    entry.owner_name = "Staff"
    await db_session.flush()
    data, _ = await backup.export_zip(db_session, inst)

    await db_session.execute(delete(Institution).where(Institution.id == inst))
    await db_session.execute(text("create schema if not exists auth"))
    await db_session.execute(text("create table if not exists auth.users (id uuid primary key)"))
    await db_session.execute(
        text("insert into auth.users (id) values (:id)"), {"id": people.ids["admin"]}
    )

    report = await backup.restore_zip(db_session, data)
    await db_session.flush()

    assert report.tables["profiles"] == 1
    assert sorted(report.profiles_skipped) == ["exam@test.edu", "staff@test.edu"]
    restored = await db_session.get(KbEntry, entry.id, populate_existing=True)
    assert restored is not None and restored.owner_id is None and restored.owner_name == "Staff"
    assert (await db_session.get(Profile, people.ids["admin"])) is not None
