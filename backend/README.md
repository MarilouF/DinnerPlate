## Seeding

Sample data is loaded manually (not on container start): `docker compose exec backend python seeds/seed_database.py`, or `python seeds/seed_database.py` when running locally. Safe to repeat. See [SETUP_GUIDE.md](../SETUP_GUIDE.md#seeding-sample-data).

## Alembic (migrations)

run a migration `alembic revision --autogenerate -m "migration_name"`
DB needs to be in sync with the last migration

todo:
check why each type is defined 2 times (api_types and app.py)
check if we can move data models outside of app
cehck why backend container is super slow to stop
check why we need to delete image each time we want to reset seed or whatver. Just volume doesn't work
