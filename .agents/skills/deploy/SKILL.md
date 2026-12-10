---
name: deploy
description: Deploy the app to the Raspberry Pi (192.168.2.252). SSH to the Pi, pull the branch, run Alembic migrations if any, rebuild and restart the containers. Preserves all existing database data. Use when the user says "deploy", "deploy to the pi", or "/deploy".
disable-model-invocation: true
---

# Deploy to Raspberry Pi

This skill deploys the DinnerPlate stack to the Raspberry Pi over SSH. It should only be used when the working directory is the project root.

## Configuration

| Setting        | Value                  |
|----------------|------------------------|
| Host           | `192.168.2.252`        |
| SSH user       | `pi`                   |
| Repo path      | `/home/pi/code/DinnerPlate` |
| Branch         | `main` (unless user specifies another) |

If a command fails because the SSH user or repo path is wrong, ask the user for the correct values instead of guessing.

## ⚠️ Data-safety rules (STRICT)

The Raspberry Pi database contains real recipes that must never be lost. While executing this skill, **never** run any of the following, remotely or locally:

- `docker compose down -v` or `docker volume rm` / `docker volume prune` (destroys `postgres_data`)
- Any `alembic downgrade` command
- Any seed scripts (`backend/seeds/`, seeder commands)
- `db.drop_all()`, `TRUNCATE`, `DROP TABLE`, `DELETE FROM`
- Removing `backend/.env` or recreating the postgres container with different credentials

Only forward migrations (`alembic upgrade head`) and container rebuilds are allowed. `db.create_all()` in the backend entrypoint is safe: it only creates missing tables and never modifies existing rows.

## Procedure

Run from the project root. **Important**: run the steps as separate `ssh pi@192.168.2.252 '...'` commands, one step at a time. Do NOT bundle everything in a single `ssh 'bash -s' <<EOF` heredoc: `docker compose run` consumes stdin, which would eat the rest of the heredoc script and silently kill the deploy mid-way. If a heredoc is used anyway, every `docker compose run` must include `-T`.

### Step 1: Pull latest code

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && git fetch origin && CURRENT=$(git rev-parse --abbrev-ref HEAD) && [ "$CURRENT" = main ] && git pull --ff-only origin main && git rev-parse HEAD'
```

`--ff-only` prevents surprise merge commits on the Pi. On branch mismatch or divergence, abort and tell the user.

### Step 2: Ensure postgres is up

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose up -d postgres'
```

If the stack was never started on the Pi, do `docker compose up -d` first, then continue.

### Step 3: Build the new backend image

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose build backend 2>&1 | tail -5'
```

**Important** — do NOT run `docker compose exec backend alembic ...`: that executes the code baked into the *old* running container. Migrations must run with the freshly pulled code, so build the backend image first.

### Step 4: Run migrations (forward-only, data-preserving)

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose run --rm -T --entrypoint alembic backend current'
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose run --rm -T --entrypoint alembic backend upgrade head'
```

- The `--entrypoint alembic` flag is **required**: the image entrypoint (`docker-entrypoint.sh`) ignores arguments and would launch gunicorn instead of running the migration (the one-shot container would hang).
- `-T` prevents stdin from being consumed by the remote TTY.
- This runs a one-shot container from the **new image** with the compose `DATABASE_URL` env.
- `upgrade head` is a no-op when there are no new migrations, so it is safe to run unconditionally. Never run `alembic downgrade`.
- If a migration fails, **stop the deploy**, show the error output to the user, and do not attempt to roll back the database.

### Step 5: Rebuild and restart app containers

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose up -d --build backend frontend 2>&1 | tail -8'
```

`--build` picks up code changes; postgres is left untouched and its volume is preserved.

### Step 6: Smoke test

```bash
ssh pi@192.168.2.252 'cd /home/pi/code/DinnerPlate && docker compose ps && curl -sf http://localhost:5000/api/recipes | head -c 100 && curl -sf -o /dev/null -w "frontend HTTP %{http_code}\n" http://localhost:3000'
```

If smoke tests fail, check `docker compose logs --tail 100 backend frontend` on the Pi and report to the user. A frontend HTTP 307 (redirect) is normal.

## Baseline stamping (one-time, already done on the Pi)

The Pi database was originally created by `db.create_all()` (before Alembic existed), so it has no `alembic_version` table and the initial migration would fail with `DuplicateTable`. On 2026-12-10 the DB was baselined with:

```bash
docker compose run --rm -T --entrypoint alembic backend stamp d2e565593db4
```

The DB is now at head (`b3c4d5e6f7a8`), so **deployments never need stamping again**. If a future DB ever hits `DuplicateTable` on `alembic upgrade head`, the fix is to `alembic stamp` the initial revision `d2e565593db4` after verifying the live schema matches it — then re-run `upgrade head`.

## Optional: migrations-only check before deploying

Compare migration files on the Pi vs locally:

```bash
ls backend/migrations/versions/*.py
ssh pi@192.168.2.252 'ls /home/pi/code/DinnerPlate/backend/migrations/versions/*.py'
```

Or check the applied revision on the Pi: `docker compose run --rm -T --entrypoint alembic backend current`.

## Failure handling

- SSH failure / auth error: ask the user for credentials or to confirm the host and user. Do not retry more than twice.
- Migration failure: report the full alembic output; the database is left as-is (alembic runs migrations transactionally per migration with `render_as_batch`).
- Build failure: the previous containers keep running (`docker compose up -d --build` only recreates containers after a successful build), so the site stays up. Report the build error.
- Hung `docker compose run` container: if a one-shot `dinnerplate-backend-run-*` container is left running, remove it with `docker rm -f <name>` — but only after confirming it is a run container, never a `recipes-*` service container.
- Never improvise destructive cleanup commands to "fix" a failed deploy.