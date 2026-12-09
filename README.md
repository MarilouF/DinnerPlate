# Cooking Recipes Web App

A full-stack web application for managing cooking recipes with:

- **Backend**: Python 3.12 (Flask) with PostgreSQL
- **Frontend**: Node.js with Next.js 16.4.6 and React 19
- **Database**: PostgreSQL

## Overview

This application provides a complete recipe management system with:

- Full CRUD operations for recipes
- Ingredient tracking with quantities and units
- Category-based organization
- Recipe difficulty and time estimation (prep, cook time, effort level)
- Image support for recipe photos
- Search and filtering capabilities

## Architecture

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Frontend  │◄────►│   Backend   │◄────►│  PostgreSQL │
│  (Next.js)  │ HTTP │   (Flask)   │  SQL │             │
└─────────────┘      └─────────────┘      └─────────────┘
```

## Quick Start with Docker

```bash
# Start all services
docker compose up -d

# Load the sample recipes (first run, or any time to reset them; safe to repeat)
docker compose exec backend python seeds/seed_database.py

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

## Troubleshooting

- **Backend won't start**: Check PostgreSQL with `docker compose ps postgres`, verify database credentials in `.env`, check logs with `docker compose logs backend`
- **Frontend won't connect to backend**: Ensure backend is running before starting frontend, check CORS configuration, verify `API_URL` (defaults to `http://localhost:5000/api`; docker-compose sets it to `http://backend:5000/api` for the frontend container)
- **Database connection errors**: Verify PostgreSQL is accessible, check database user and password, ensure database exists

## Deployment Addresses

| Service | URL | Port |
|---------|-----|------|
| Frontend (Next.js) | http://localhost:3000 | 3000 |
| Backend API (Flask) | http://localhost:5000 | 5000 |
| PostgreSQL | postgres:5432 | 5432 |

## Detailed Setup Instructions

For specific setup instructions, see the dedicated README files:

- **Backend**: `backend/README.md` - Backend setup, API endpoints, database schema
- **Frontend**: `frontend/README.md` - Frontend setup, development workflow

## Technologies

- Backend: Python 3.12, Flask, SQLAlchemy, PostgreSQL
- Frontend: Next.js 16.4.6, React 19, TypeScript
- Database: PostgreSQL
- Containerization: Docker, Docker Compose

## Todo

[ ] Fix scroll bar in "create recipe" page. Button "Save" and "Next" are not visible at the same time
[ ] Add Icon / logo
[ ] Rename "Cooking Recipe Manager" to "DinnerPlate"
[ ] Create skill so AI can generate a json recipe from text (eg. web page), image (screenshot) and/or video (instagram/tiktok)
[ ] Add a "Saved" list of recipe so we can remember what we planned on eating
[ ] Add uniform quantities to ingredients
[ ] Add json import for recipes (might be able to use seeder already)
[ ] Paging / sorting in APIs
[ ] Mobile responsive design
[ ] Add "To Try" tag to recipes

---
