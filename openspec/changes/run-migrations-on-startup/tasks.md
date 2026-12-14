# Tasks

## 1. Alembic owns the schema at startup

- [ ] 1.1 In `backend/docker-entrypoint.sh`, replace the `db.create_all()` block with:
  - a probe for `alembic_version` and `recipes` (`to_regclass`);
  - `alembic stamp d2e565593db4` when `alembic_version` is missing and `recipes` exists;
  - `alembic upgrade head`.

  Exit non-zero, and log which step failed, on any failure before `exec gunicorn`.

  Verify on a fresh volume (`docker compose down -v && docker compose up -d --build backend`):
  - `docker compose exec postgres psql -U recipes_user -d recipes_db -c '\d recipes'` shows `saved` and `saved_at`;
  - `docker compose exec backend alembic current` reports `b3c4d5e6f7a8 (head)`.
- [ ] 1.2 Verify the legacy baseline path:
  1. Check out `22bf9ad`.
  2. Start the stack on a fresh volume and create a recipe.
  3. Switch back to the new code and rebuild the backend.

  The recipe's ingredients are now `{name, quantity, unit}` objects (`curl localhost:5000/api/recipes`), and `alembic current` reports head.
- [ ] 1.3 Verify the container refuses to start when a migration fails:
  1. Add a temporary revision that raises.
  2. Run `docker compose up -d --build backend`.

  The container exits non-zero and the logs show the migration error. Remove the temporary revision afterwards.
- [ ] 1.4 Run `docker compose restart backend` twice. Verify that the logs show no migration applied and that the API still answers.

## 2. Tooling, deploy skill, docs

- [ ] 2.1 Move `pytest` from `backend/requirements.txt` to a new `backend/requirements-dev.txt` (`-r requirements.txt` + `pytest==8.3.4`). Verify:
  - `docker compose exec backend sh -c "pip install -r requirements-dev.txt && python -m pytest -q"` passes;
  - `docker compose exec backend pip show pytest` fails in a freshly built image, before the dev install.
- [ ] 2.2 Update `.agents/skills/deploy/SKILL.md`:
  - Migrations now run on container start, so replace Step 4 with an optional `alembic current` pre-check, and add a post-check after Step 5.
  - Update the sentence that says "`db.create_all()` is safe".
  - Keep the forward-only and data-safety rules, and the manual-stamp fix for `DuplicateTable` or duplicate-column failures.

  Verify by reading it through: no step runs `upgrade head` by hand, and the data-safety list is unchanged.
- [ ] 2.3 Update `backend/README.md`:
  - "Database Schema": add `saved`, `saved_at` and `image_id`.
  - Add a "Migrations" section: migrations run on startup, how to add a revision (`alembic revision -m ...`), and how to fix a failed baseline by hand. Note that a dev volume created by the old `create_all` entrypoint (it already has `saved`/`saved_at`) won't start and must be recreated with `docker compose down -v` (dev only, never on the Pi).
  - Add a "Tests" section with the `requirements-dev.txt` command.
  - Remove the mention of `create_all`.

  Verify that the documented commands run as written.

## 3. Integration check

- [ ] 3.1 On a fresh `docker compose down -v && docker compose up -d --build`, seed with `docker compose exec backend python seeds/seed_database.py`. Then open the catalog and a recipe page, and verify:
  - the catalog lists the recipes;
  - `curl localhost:5000/api/saved` returns `[]`;
  - `alembic current` reports head.
