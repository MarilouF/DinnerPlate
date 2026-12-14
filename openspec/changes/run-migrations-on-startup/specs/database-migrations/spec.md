# Spec Delta

## Purpose

Keeps the database schema current in every environment by applying versioned, forward-only migrations when the backend starts, without losing existing data.

## ADDED Requirements

### Requirement: Schema is migrated before the backend serves requests

When the backend starts, it SHALL bring the database schema to the latest migration before accepting any request. Starting the backend SHALL NOT require any manual migration command.

#### Scenario: Fresh database
- **GIVEN** an empty database
- **WHEN** the backend starts
- **THEN** all tables exist with the latest schema, including the saved-recipe columns
- **AND** the database records that it is at the latest migration

#### Scenario: Database behind the latest migration
- **GIVEN** a database at an older migration
- **WHEN** a backend containing newer migrations starts
- **THEN** the pending migrations are applied before the first request is served

#### Scenario: Restart is a no-op
- **GIVEN** a database already at the latest migration
- **WHEN** the backend is restarted
- **THEN** no schema or data change happens and the backend starts normally

### Requirement: Legacy unversioned databases are baselined

A database whose tables were created without migration tracking, before the saved-recipe columns existed, SHALL be recognized as being at the initial migration, then upgraded to the latest migration, without recreating existing tables.

#### Scenario: Legacy database is upgraded in place
- **GIVEN** a database that has the recipes table but no migration-tracking record
- **WHEN** the backend starts
- **THEN** the database is marked as being at the initial migration and the later migrations are applied
- **AND** existing recipes are kept, with their ingredients converted to the structured shape

### Requirement: A failed migration prevents startup

If a migration fails, the backend SHALL NOT start serving requests and SHALL exit with an error that names the failure.

#### Scenario: Migration error
- **WHEN** a migration fails during startup
- **THEN** the backend process exits with a non-zero status and logs the migration error
- **AND** no request is served against the partially migrated database

### Requirement: Migrations preserve data and only move forward

Startup migrations SHALL only upgrade the schema; they SHALL NOT downgrade, drop tables, or delete recipe data.

#### Scenario: Existing data survives an upgrade
- **GIVEN** a database with recipes and saved state
- **WHEN** the backend starts and applies pending migrations
- **THEN** every recipe, its ingredients, and its saved state are still present
