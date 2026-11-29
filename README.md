# Cooking Recipes Web App

A full-stack web application for managing cooking recipes with:
- **Backend**: Python 3.12 (Flask) with PostgreSQL
- **Frontend**: Node.js with Next.js and React 19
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

# Load the sample recipes (first run, or any time to reset them; safe to repeat)
docker compose exec backend python seeds/seed_database.py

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

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials
python app.py

# In another terminal, load the sample recipes (safe to repeat)
python seeds/seed_database.py
```

> **Note**: This project requires **Python 3.12** for optimal compatibility with SQLAlchemy. Python 3.14 is not yet fully supported.

#### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

> **Note**: Frontend uses **Next.js 16.4.6** with React 19. Dev server runs on `http://localhost:3000`

## Database Schema

The PostgreSQL database will include:
- `recipes` table (id, name, description, category_id, instructions, prep_time_minutes, cook_time_minutes, servings)
- `ingredients` table (id, name, quantity, unit, recipe_id)
- `categories` table (id, name)

> **Note**: Frontend uses Next.js 16.4.6 with React 19. The development server runs on port 3000.
