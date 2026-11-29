# Backend Setup Guide

## Overview

The backend is a Python 3.12 Flask API for managing recipes with PostgreSQL.

## Quick Start with Docker

```bash
# Navigate to backend directory
cd backend

# Start backend container
docker compose up backend -d

# Load the sample recipes (first run, or any time to reset them; safe to repeat)
docker compose exec backend python seeds/seed_database.py

# Backend API: http://localhost:5000
```

## Manual Setup

### Prerequisites

- **Python 3.12** (Python 3.14 is not yet fully supported)
- PostgreSQL database
- Docker and Docker Compose (optional, for containerized setup)

### Installation

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Environment Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your database credentials:
```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/recipes_db
```

### Running the Backend

```bash
# Start the Flask development server
python app.py
```

The backend will start on `http://localhost:5000`

### Docker Setup

```bash
# Build and start backend container
docker compose up backend -d

# Access logs
docker compose logs -f backend

# Stop backend container
docker compose stop backend
```

## Database Schema

- `recipes` table (id, name, instructions, staple_ingredients, required_ingredients, prep_time_minutes, cook_time_minutes, effort, duration, type)
- `images` directory (local storage for uploaded images)

## Seeding Database

```bash
# Load sample data
python seeds/seed_database.py
```

## Notes

- The backend uses SQLAlchemy for ORM
- Image files are stored in the `backend/images/` directory
- CORS is configured to allow requests from frontend containers and localhost:3000

## Troubleshooting

- Check PostgreSQL status: `docker compose ps postgres`
- View backend logs: `docker compose logs backend`
- Verify database credentials in `.env`

## Todo

[ ] Backend docker container super slow to stop
