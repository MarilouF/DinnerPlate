# Design

## Context

- `backend/docker-entrypoint.sh` waits for Postgres, runs `db.create_all()` plus `CREATE EXTENSION IF NOT EXISTS unaccent`, then `exec gunicorn`. It ignores its arguments.
- Alembic is configured in `backend/alembic.ini` (`script_location = migrations`). `migrations/env.py` prefers `DATABASE_URL`, which compose sets. The revision chain is:
  - `d2e565593db4`: initial; creates the tables and `unaccent`.
  - `a1b2c3d4e5f6`: adds `saved` and `saved_at`.
  - `b3c4d5e6f7a8`: converts ingredient strings to objects; idempotent.
- The Pi database was stamped `d2e565593db4` by hand on 2026-12-10 and is at `b3c4d5e6f7a8`. The `deploy` skill runs `alembic upgrade head` in a one-shot container before restarting.

## Goals / Non-Goals

**Goals:**
- One schema path for every environment: Alembic, run automatically at container start.
- Legacy `create_all` databases are baselined safely, with no manual commands.
- Refuse to start when a migration fails.

**Non-Goals:**
- Migrating from several replicas at once. The stack runs a single backend container.
- Automatic downgrades or rollback tooling.
- Editing existing revisions. They are already applied on the Pi.
- Schema alignment of the JSON ingredient columns. They are replaced in `ingredient-line-items`.

## Decisions

1. **The entrypoint runs `alembic stamp` when needed, then `alembic upgrade head`, before gunicorn.**
   - A small probe, `to_regclass('public.alembic_version')` and `to_regclass('public.recipes')`, decides whether to stamp: when `alembic_version` is missing and `recipes` exists, it runs `alembic stamp d2e565593db4`.
   - `alembic upgrade head` then always runs.
   - The script uses `set -e`, or checks explicitly, so that any failure exits non-zero before `exec gunicorn`.

   *Alternatives:*
   - **Flask-Migrate's `flask db upgrade`:** it does the same job, but the deploy skill and the docs already use the bare `alembic` CLI.
   - **Keeping `create_all` and adding `ALTER ... IF NOT EXISTS`:** rejected because it leaves two sources of the schema, which drift apart.

2. **Remove `db.create_all()` and the separate `CREATE EXTENSION` from the entrypoint.** The initial migration already creates both. If `create_all` stayed, it would create the tables on a fresh database before Alembic runs, and `upgrade head` would then fail with `DuplicateTable`.

3. **Baseline only to the initial revision.** We assume every legacy `create_all` database predates `a1b2c3d4e5f6` (no `saved` columns). Such a database matches `d2e565593db4`, and `b3c4d5e6f7a8` is idempotent.
   - **Unsupported case:** a database created by the current entrypoint's `create_all`, which already has the `saved` columns. It fails at `a1b2c3d4e5f6` with a duplicate column. This only affects local dev volumes; the Pi is already stamped and at head.
   - **Handling:** the container exits non-zero (Decision 1). The fix is to recreate the dev volume (`docker compose down -v`, never on the Pi), or to stamp by hand. The README documents this.
   - We don't add detection logic for this case.

4. **Test dependencies.** `backend/requirements-dev.txt` contains `-r requirements.txt` and `pytest`. The documented test command is `docker compose exec backend sh -c "pip install -r requirements-dev.txt && python -m pytest -q"`, and the other follow-up changes use it too.

## Risks / Trade-offs

- **Concurrent starts race on migrations** → There is a single backend container. Alembic runs each migration in a transaction, so a crash leaves the previous revision intact.
- **A long migration delays startup** → The data volume is tiny, and the frontend only waits for the backend container to start.
- **Auto-migration hides schema changes during a deploy** → The deploy skill keeps `alembic current` before and after as explicit checks.
- **Wrong baseline on a dev volume created by the current entrypoint** → The container refuses to start (Decision 3). The documented fix is recreating the dev volume.

## Migration Plan

1. Deploy as usual. The Pi already has `alembic_version` at head, so the entrypoint skips stamping, and `upgrade head` does nothing.
2. Rollback: redeploy the previous image. No schema was changed by this change.
