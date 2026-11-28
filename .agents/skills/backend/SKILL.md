---
name: backend
description: Manage the backend Docker container. Use for starting, stopping, and restarting the backend service.
disable-model-invocation: true
---

# Backend

This skill manages the backend Docker container. It should only be used when the working directory is the project root.

## Commands

Use the following commands:

- `/backend start` - Start the backend container
- `/backend stop` - Stop the backend container
- `/backend restart` - Restart the backend container

## Usage

All commands must be run from the project root directory.

When you use a command:
- `start` uses `docker compose up -d backend` (starts only the backend service)
- `stop` uses `docker compose stop backend` (stops only the backend service)
- `restart` uses `docker compose stop backend && docker compose up -d backend` (restarting only the backend service)

## Note

This skill only affects the **backend container**. Other containers (postgres, frontend) are not affected by these commands.
