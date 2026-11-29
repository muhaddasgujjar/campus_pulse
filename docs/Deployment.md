# Deployment and Operations (M6)

Everything here is on free plans (D14). OpenAI is the only paid service: the backup LLM and the embeddings, with a daily cap (D14 amended 2026-11-28).
Do the steps in order. Never paste a secret into chat, an issue, a commit or a file in this repo: secrets only go into the Render, Vercel and GitHub dashboards.

```
 Browser ──HTTPS──▶ Vercel (Next.js web)        GitHub Actions
    │                                            ├─ ci: tests, image, security scan
    └──HTTPS / WSS─▶ Render free (FastAPI, Docker) ◀── jobs: daily POST /internal/jobs/daily
                        │        │                 ├─ migrate: alembic on merge to main
                        │        └─▶ Upstash Redis └─ smoke: /readyz and pages after deploy
                        └─▶ Supabase prod (Postgres + pgvector, Auth)
 UptimeRobot ──▶ /readyz every 5 min, email on failure
```

## 1. Accounts and settings to create by hand

| # | Where | What to do | Value it gives you |
|---|---|---|---|
| 1 | **Supabase** | Create the **prod** project (a second org, or pause `maiku`: the free plan allows 2 active projects per org). Region: Mumbai (ap-south-1). Keep `campus-pulse-dev` for development | Project ref |
| 2 | Supabase > Connect | Copy the **transaction pooler** URL (port 6543) and the **session pooler** URL (port 5432), with the database password | `DATABASE_URL` (6543), `DATABASE_URL_MIGRATIONS` (5432) |
| 3 | Supabase > Project Settings > API | Copy the Project URL, the **service role** key (secret) and the **anon/publishable** key (public) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| 4 | Supabase > Authentication > Sign In / Providers | Turn on **Anonymous sign-ins** (students, D16). Turn off "Allow new users to sign up" with email (staff are created by an admin) | |
| 5 | **Upstash** | Create a Redis database (free, region closest to Singapore). Copy the `rediss://` URL | `REDIS_URL` |
| 6 | **Groq** console | Create an API key on the free plan | `GROQ_API_KEY` |
| 7 | **OpenAI** platform | Create a project key. Under Limits set a **monthly budget** and an email alert. Name the budget owner in Memory.md Section 8 | `OPENAI_API_KEY` |
| 8 | **Render** | Dashboard > New > **Blueprint**, pick this repo. Render reads `render.yaml` and asks for every `sync: false` value. Use the values from steps 2 to 7. Leave `CORS_ORIGINS` as a placeholder for now. Check Settings > Auto-Deploy says "After CI checks pass" | API URL `https://<name>.onrender.com`, the generated `INTERNAL_JOBS_SECRET` (Environment tab) |
| 9 | **Vercel** | New Project > import this repo. Root Directory: `apps/web`. Framework: Next.js. Environment variables (Production): `NEXT_PUBLIC_API_URL` = Render URL, `NEXT_PUBLIC_WS_URL` = the same URL with `wss://`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Nothing secret goes here | Web URL `https://<name>.vercel.app` |
| 10 | Render > Environment | Set `CORS_ORIGINS` to the Vercel URL (no trailing slash). Save: Render redeploys | |
| 11 | Supabase > Authentication > URL Configuration | Site URL = the Vercel URL | |
| 12 | **GitHub** > repo > Settings > Secrets and variables > Actions | Add `DATABASE_URL_MIGRATIONS` (step 2, session pooler), `API_BASE_URL` (Render URL), `WEB_URL` (Vercel URL), `INTERNAL_JOBS_SECRET` (step 8) | |
| 13 | GitHub > Settings > Branches | Protect `main`: require a pull request and the `ci` checks | |
| 14 | **UptimeRobot** | New HTTP(S) monitor on `https://<render>/readyz`, every 5 minutes, alert contact = the team email. Leave it **paused** outside demo week and UAT (a permanently awake API uses about 720 of the 750 free Render hours a month) | |

Free limits to record in Memory.md Section 7 (read them in each dashboard): Render, Vercel, Upstash, GitHub Actions, UptimeRobot.

## 2. First deploy

1. Merge the M6 pull request into `main`. `migrate` runs the migrations on the prod database, `ci` passes, Render deploys, Vercel deploys, `smoke` checks the URLs.
   If `DATABASE_URL_MIGRATIONS` was added after the merge, run **Actions > migrate > Run workflow** once.
2. Load the seed data and the first admin, from a laptop, with the prod values in your shell only (never in a file in the repo):
   ```bash
   cd apps/api
   export DATABASE_URL='<session pooler URL>' SUPABASE_URL='...' SUPABASE_SERVICE_ROLE_KEY='...' \
          OPENAI_API_KEY='...' EMBEDDING_MODEL=text-embedding-3-small
   uv run python -m app.cli seed
   uv run python -m app.cli user add you@lgu.edu.pk --name "Your Name" --role admin
   unset DATABASE_URL SUPABASE_SERVICE_ROLE_KEY OPENAI_API_KEY
   ```
3. Open the Vercel URL: the chat answers a fee question, the admin portal signs in.
4. Run **Actions > jobs > Run workflow** once and read the report in the run summary.

## 3. Every later deploy

Merge a pull request into `main`. Nothing else: migrations, deploys and the smoke test run by themselves. A red `smoke` or `jobs` run emails the repository owner.

Rules for migrations: add, do not drop or rename, in the same release. Remove old columns one release later. That keeps a rollback safe.

## 4. Rollback

- **API (Render):** Dashboard > the service > Events > pick the last good deploy > **Rollback**. Takes about a minute. Or `git revert` the bad commit and merge: the normal pipeline redeploys.
- **Web (Vercel):** Deployments > the last good one > **Promote to Production** (instant).
- **Database:** migrations are not rolled back automatically. If a migration broke data, restore the latest export (Section 6) into a fresh project and point Render at it. Because migrations only add, the previous API version still runs on the new schema.
- After any rollback run **Actions > smoke > Run workflow**.

## 5. Monitoring and alerts

| Signal | Where | Alert |
|---|---|---|
| API down or database unreachable | UptimeRobot on `/readyz` (503 when the database or Redis fails) | Email |
| Deploy broken | `smoke` workflow after every merge | GitHub email to the owner |
| Database at 80 % of 500 MB | `jobs` workflow (daily 08:00 PKT) fails with the size in the summary | GitHub email |
| Expiring content | Admin dashboard "Needs attention"; the daily job counts it | In app (no email, D16) |
| Usage and LLM calls | Admin dashboard (today's usage, 14-day chart); daily job summary | None |
| Errors | Render > Logs (JSON, request id on every line) | None (Sentry is optional, not set up) |

**Alert test (exit criterion).** Do once after the first deploy and note the date in Memory.md:
1. UptimeRobot: point a test monitor at `https://<render>/does-not-exist` (404). An email arrives within 5 minutes. Delete the test monitor.
2. Jobs: Render > Environment, set `DATABASE_LIMIT_MB=1`, run **Actions > jobs**. The run fails with "database is ... MB of 1 MB" and GitHub emails you. Set it back to `500`.

**Supabase keep-alive:** the daily job queries the database, so the project never sits idle for 7 days. GitHub turns scheduled workflows off after 60 days without a commit; if the `jobs` workflow shows "disabled", enable it again under Actions.

## 6. Backups and restore

The Supabase free plan has **no automatic backups**. The backup is:
- the seed files in git (`seed/lgu`), and
- **Admin > Settings > Export all data** (or `uv run python -m app.cli export file.zip`): a zip with `<table>.json` (exact rows, used by restore) and `<table>.csv` (for spreadsheets) for every table. Student chats, student profiles and search chunks are left out on purpose (private, 60-day retention; chunks are rebuilt). Download it **every week and before every migration**, and keep it outside the repo.

**Restore into a fresh Supabase project** (tested locally into an empty database on 2026-11-29; repeat on Supabase before the demo):
1. Create the project (Section 1, steps 1 to 4).
2. Re-create the staff and admin accounts with `app.cli user add` **before** restoring if you want their profiles back. Profiles whose account does not exist are skipped, and the content they owned keeps the owner's name but loses the link.
3. Migrate and restore, with the new project's session pooler URL in `DATABASE_URL`:
   ```bash
   cd apps/api
   export DATABASE_URL='<new session pooler URL>' OPENAI_API_KEY='...' EMBEDDING_MODEL=text-embedding-3-small
   uv run alembic upgrade head
   uv run python -m app.cli restore campus-pulse-export-YYYY-MM-DD.zip   # restores, then re-embeds
   ```
   The restore refuses a database that already has the institution.
4. Point Render's `DATABASE_URL` (and GitHub's `DATABASE_URL_MIGRATIONS`) at the new project. Run **Actions > smoke**.

## 7. Security checks

| Check | How |
|---|---|
| Dependencies | CI `security` job: `pip-audit` on `uv.lock`, `npm audit --omit=dev --audit-level=high` |
| Secrets | CI `security` job: gitleaks over the full history. Pre-commit hook blocks Google, OpenAI, Groq, Supabase keys, JWTs and database URLs with passwords. `.env` files are blocked |
| Headers | API: nosniff, frame DENY, no-referrer, permissions policy; in prod also CSP `default-src 'none'` and HSTS. Web: CSP limited to the site, the API and Supabase; microphone for this site only |
| Uploads | PDF and Word only: signature, size and type checks; macros, encrypted files, zip bombs and XML entities refused (tests in `test_docx.py`, `test_ingestion_units.py`) |
| Prompt injection | Retrieved text sits in a JSON `<data>` block with `<` and `>` escaped, so it cannot close the block; the question cannot close its tag; the LLM never writes SQL (D10) and unknown tools are ignored; the post-check replaces invented numbers. Golden items g063 to g068. **Limit:** an approved document that itself states a wrong number passes the post-check, so staff approval (D6) is the real control |
| Rate limits | 20 messages per 10 minutes per IP (Redis), voice upload limit, per-provider LLM quotas |
| RBAC | Every admin route checks the role on the server; tested per route and role (`test_admin_api.py`) |

## 8. Load test

```bash
# terminal 1: an API with templates only (no LLM cost) and a high rate limit
cd apps/api
LLM_PROVIDERS=template EMBEDDING_MODEL=fake OPENAI_API_KEY= CHAT_RATE_LIMIT_MESSAGES=1000 \
  RESPONSE_CACHE_TTL_SECONDS=0 uv run python -m app.devtools.serve --port 8002 --db campus_pulse_load
# terminal 2
uv run python -m app.devtools.loadtest --url ws://127.0.0.1:8002 --sessions 10 --turns 3
```

Results on a laptop (2026-11-29, templates only, cache off): 10 sessions x 3 turns, 30/30 answered, p95 0.36 s; 30 sessions x 3 turns, 90/90 answered, p95 1.24 s; about 150 MB of memory. Render free has far less CPU (0.1 CPU): repeat against the Render URL after the first deploy (`--url wss://<render>`, set `CHAT_RATE_LIMIT_MESSAGES` high there only for the test).

**The real ceiling is the LLM quota, not the server.** Each LLM-planned turn costs up to 2 calls. Groq free (2026-10-05): 30 requests a minute, 1,000 a day and 8,000 tokens a minute per model, which is about **3 to 4 LLM turns a minute** and **about 500 a day**. Exact-data questions (fees, dates, offices) and cached answers use no LLM call. Past Groq's limit, OpenAI answers up to `OPENAI_RPD_LIMIT` (500 requests a day, billed), then templates and extractive answers only (tested in `test_degraded.py`).

## 9. Degraded modes

| Failure | What users see | Test |
|---|---|---|
| LLM quota used up (all providers) | Exact data still answered from tables; knowledge answers quote the approved entry; otherwise the fallback with an office contact | `test_degraded.py` |
| One LLM provider down | The next provider answers, then templates | `test_llm_providers.py`, `test_agent_graph.py` |
| Redis down | Rate limit, session memory and quotas fall back to process memory; cache misses | `test_chat_stores.py`, `test_health.py` |
| Supabase paused or unreachable | Chat: "The assistant is unavailable right now"; REST: 503 "The database is unavailable right now (it may be paused)"; `/readyz` 503 so UptimeRobot alerts. Restore the project in the Supabase dashboard | `test_chat_ws.py` |
| Render asleep (cold start about a minute) | Chat shows "Waking up the assistant…" and retries | `tests/chat/socket.test.ts` |
| Live fetch down | Not built yet (Should, not started) | |
