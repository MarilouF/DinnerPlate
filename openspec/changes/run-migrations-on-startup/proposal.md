# Proposal

## Why

`backend/docker-entrypoint.sh` still builds the schema with `db.create_all()` and never runs Alembic. The saved-recipes columns and the ingredient data migration (`a1b2c3d4e5f6`, `b3c4d5e6f7a8`) only reach a database when someone runs `alembic upgrade head` by hand. The Pi works only because it was stamped and upgraded manually.

Every other environment breaks:
- An **existing** `create_all` database never gets the `saved`/`saved_at` columns, so every recipe query fails.
- A **fresh** database gets its tables from `create_all` with no `alembic_version` row, so the next `alembic upgrade head` fails with `DuplicateTable`. After this change, a fresh database is built by Alembic alone. Volumes already created this way are not repaired automatically (see below).

The follow-up change `ingredient-line-items` adds a new table and a data migration. That migration must run reliably in every environment, so this change comes first.

## What Changes

- The backend container brings the database schema to the latest migration **before** it serves requests. Alembic becomes the only source of the schema, and `db.create_all()` is removed from the entrypoint.
- A legacy database created by `create_all` (it has a `recipes` table but no `alembic_version` table) is baselined automatically to the initial revision, then upgraded. This assumes legacy databases predate the saved-recipes columns. A local volume created by the current entrypoint (which already has `saved`/`saved_at`) is not supported: it fails at `a1b2c3d4e5f6` and must be recreated (`docker compose down -v`, dev only, never on the Pi).
- If a migration fails, the container exits non-zero, so the app never serves a half-migrated database.
- The `deploy` skill drops the manual `alembic upgrade head` step. `alembic current` stays as an optional pre-check and post-check, and the forward-only, never-downgrade rule stays.
- `pytest` moves out of the production image into `backend/requirements-dev.txt`.
- `backend/README.md` documents that migrations run on startup, how to add a revision, how to fix a failed baseline by hand, how to run the tests, and the current schema.

Out of scope: the nullable/`NOT NULL` mismatch on the JSON ingredient columns. `ingredient-line-items` replaces those columns with a table.

## Capabilities

### New Capabilities
- `database-migrations`: How the backend keeps the database schema current in every environment: automatic forward migration on startup, baselining of legacy databases, refusing to start when a migration fails, and keeping existing data.

### Modified Capabilities
None.

## Impact

- `backend/docker-entrypoint.sh`
- `backend/requirements.txt`, new `backend/requirements-dev.txt`, `backend/README.md`
- `.agents/skills/deploy/SKILL.md`
- No API or schema change. The Pi database is already at head, so nothing is applied there.
