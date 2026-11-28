---
name: frontend
description: Manage the frontend React container. Use for starting, stopping, and restarting the frontend service.
disable-model-invocation: true
---

# Frontend

This skill manages the frontend React container. It should only be used when the working directory is the project root.

## Commands

Use the following commands:

- `/frontend start` - Start the frontend container
- `/frontend stop` - Stop the frontend container  
- `/frontend restart` - Restart the frontend container

## Usage

All commands must be run from the project root directory.

When you use a command:
- `start` and `stop` use `docker compose up -d` or `docker compose stop`
- `restart` uses `docker compose down` followed by `docker compose up -d` to ensure any configuration changes take effect

The frontend runs on port 3000.
