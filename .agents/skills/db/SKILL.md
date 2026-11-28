---
name: db
description: Manage the PostgreSQL database container. Use for starting, stopping, and restarting the database service.
disable-model-invocation: true
---

# Database

This skill manages the PostgreSQL database container. It should only be used when the working directory is the project root.

## Commands

Use the following commands:

- `/db start` - Start the database container
- `/db stop` - Stop the database container  
- `/db restart` - Restart the database container

## Usage

All commands must be run from the project root directory.

When you use a command:
- `start` and `stop` use `docker compose up -d` or `docker compose stop`
- `restart` uses `docker compose down` followed by `docker compose up -d` to ensure any configuration changes take effect
