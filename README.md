# Cooking Recipes Web App

A full-stack web application for managing cooking recipes with:
- **Backend**: Python 3.12 (Flask) with PostgreSQL
- **Frontend**: Node.js with React typescript
- **Database**: PostgreSQL

## Features

- Recipe CRUD operations
- Ingredient management
- Category filtering
- Search functionality
- User authentication (optional)

## Setup

### Quick Start with Docker

```bash
# Start all services
docker compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

### Manual Setup

#### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

> **Note**: This project requires **Python 3.12** for optimal compatibility with SQLAlchemy. Python 3.14 is not yet fully supported.

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Database Schema

The PostgreSQL database will include:
- `recipes` table (id, name, description, category_id, instructions, prep_time_minutes, cook_time_minutes, servings)
- `ingredients` table (id, name, quantity, unit, recipe_id)
- `categories` table (id, name)

> **Note**: This project uses `docker compose` (without hyphen) which is the modern Docker Compose plugin version included with Docker Engine 20.10+.
