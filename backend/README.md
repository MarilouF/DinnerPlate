## Alembic (migrations)

run a migration `alembic revision --autogenerate -m "migration_name"`
DB needs to be in sync with the last migration

todo:
delete DB before seeding
check why each type is defined 2 times (api_types and app.py)
check if we can move data models outside of app
cehck why backend container is super slow to stop
check why we need to delete image each time we want to reset seed or whatver. Just volume doesn't work
seed when running locally (python app.py) like on the docker container