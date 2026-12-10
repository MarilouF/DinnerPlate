# Agents

This project uses Pi coding agent with custom skills for managing the services.

## ⚠️ Important: Frontend Agent Instructions

**Before working in the `frontend/` directory**, always check `frontend/AGENTS.md` for:
- Frontend-specific agent skills and commands
- Frontend security policies and constraints
- Any frontend-only instructions

The backend `AGENTS.md` only covers backend-specific operations.

## Security Policy

**IMPORTANT:** The agent should **NOT** modify any files outside this project directory.

- All file modifications must be within `.agents/`, `frontend/`, `backend/`, or other project directories
- If the agent needs to edit a file outside this scope, it **MUST** ask the user for authorization before proceeding
- Never write to, create, or modify files in your home directory, system directories, or other projects without explicit user confirmation

## Skills

### deploy

Deploys the app to the Raspberry Pi (192.168.2.252) over SSH: pulls the branch, runs Alembic migrations (forward-only), and rebuilds/restarts the containers. Never destroys database data.

To use, type `/deploy` in Pi.

**Skill location:** `.agents/skills/deploy/SKILL.md`

### backend

Manages the backend Docker container. Available commands:
- `/backend start` - Start the backend container
- `/backend stop` - Stop the backend container  
- `/backend restart` - Restart the backend container

To use, type one of the commands above in Pi.

**Skill location:** `.agents/skills/backend/SKILL.md`
