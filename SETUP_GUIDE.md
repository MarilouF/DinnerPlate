# Setup Guide for Cooking Recipes Web App

## Prerequisites

- Docker and Docker Compose (recommended)
- OR Python 3.12+ and Node.js 18+ for manual setup

## Quick Start with Docker

```bash
# Clone or navigate to the project directory
cd DinnerPlate

# Start all services
docker compose up -d

# Check if services are running
docker compose ps

# Access the application
# Frontend (Next.js): http://localhost:3000
# Backend API: http://localhost:5000/api/health
```

> **Note**: Frontend uses Next.js 16.4.6 with React 19.

## Manual Setup

### Backend (Flask)

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

> **Note**: The project requires **Python 3.12** for compatibility with SQLAlchemy 2.0.23.

4. Configure environment variables:
```bash
# For Docker (default):
cp .env.example .env
# Use the .env.example settings for Docker

# For local PostgreSQL:
cp .env.example .env.local
# Edit .env.local with your local PostgreSQL credentials
# Change DATABASE_URL to: postgresql://recipes_user:recipes_password@localhost:5433/recipes_db
```

5. Initialize the database:
```bash
# Using Python
python -c "from app import app; app.app_context().exit" && python -c "from app import db, app; with app.app_context(): db.create_all()"

# Or manually with psql (if running PostgreSQL locally on port 5433)
psql postgresql://recipes_user:recipes_password@localhost:5433/recipes_db
```

6. Run the backend:
```bash
python app.py
# Or for production:
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend (Next.js)

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
# Access at http://localhost:3000
```

> **Note**: Frontend uses Next.js 16.4.6 with React 19.

## Database Setup

### Using Docker

The database is automatically set up with Docker Compose. The initial schema includes:

- **Tables**: created automatically when the backend starts

Sample data is **not** loaded automatically; see [Seeding sample data](#seeding-sample-data).

### Seeding sample data

The seed contains 6 categories (Desserts, Main Courses, Appetizers, Salads, Soups, Vegetarian) and ~20 sample recipes from `backend/seeds/`. Run it manually once the backend is up:

```bash
# Backend in Docker
docker compose exec backend python seeds/seed_database.py

# Backend running locally (.env.local pointing at localhost:5433)
cd backend
python seeds/seed_database.py
```

The seeder is idempotent: rows are upserted by id, so running it again resets the sample recipes to their seed values without duplicating them, and recipes you created yourself are left untouched. Saving a recipe remembers its staple ingredients (seeding does too). To remember the staples of recipes that already exist, e.g. after an upgrade, run (safe to repeat):

```bash
docker compose exec backend flask --app app remember-staples
```

To start from an empty database instead, remove the volume with `docker compose down -v`, then start and seed again.

### Manual Setup

```bash
# Create database and tables (note port 5433 for Docker)
psql postgresql://recipes_user:recipes_password@localhost:5433/recipes_db -f backend/init_db.sql
```

## Development Workflow

1. Start backend first (it initializes the database):
```bash
docker compose up backend -d
```

2. Start frontend:
```bash
docker compose up frontend -d
```

3. Access at http://localhost:3000 (Next.js development server)

## API Endpoints

### Recipes
- `GET /api/recipes` - List recipes. Optional `q` (name/ingredient search, case- and accent-insensitive) and repeatable `effort`, `duration`, `type` filters (OR within a category, AND across)
- `GET /api/recipes/random` - A random recipe matching the same `q` / filter params as the list; `exclude=<id>` skips that recipe unless it is the only match
- `GET /api/recipes/:id` - Get a recipe
- `POST /api/recipes` - Create a recipe (the id is generated from the name)
- `PUT /api/recipes/:id` - Replace a recipe's fields (the id never changes)
- `DELETE /api/recipes/:id` - Delete a recipe (and its image)

### Images
- `GET /api/images` - List image files
- `GET /api/images/:id` - Get an image
- `POST /api/images` - Upload an image (multipart field `image`)
- `DELETE /api/images/:id` - Delete an image

### Google Keep
- `POST /api/keep/recipes/:id/ingredients` - Add a recipe's required ingredients to the configured Keep list

### Staples
- `GET /api/staples` - Ingredients ever saved as a staple (normalized: lowercase, no accents). The recipe form pre-checks them as staple when added

### Health
- `GET /api/health`

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running: `docker compose ps postgres`
- Verify database credentials in `.env`
- Check logs: `docker compose logs backend`

### Frontend won't connect to backend
- Ensure backend is running before starting frontend
- Check CORS configuration in backend
- Verify `API_URL` (defaults to `http://localhost:5000/api`; docker-compose sets it to `http://backend:5000/api` for the frontend container)

### Database connection errors
- Verify PostgreSQL is accessible
- Check database user and password
- Ensure database exists: `psql postgresql://recipes_user:recipes_password@localhost:5433/`
- For local development, make sure `.env.local` is configured with the correct DATABASE_URL

## Adding New Features

### Backend layout (`backend/dinnerplate/`)
- `models/` - SQLAlchemy models (add the column to the initial migration while pre-v1)
- `validation/` - request body validation
- `services/` - business rules (recipes, images, search, Google Keep); raise `ApiError` for error responses
- `routes/` - thin Flask blueprints: parse the request, call a service, return JSON
- `domain/options.py` - allowed enum values (mirrors the frontend)
- `config.py`, `extensions.py`, `errors.py` - configuration, `db`/`migrate`, and the JSON error handler

To add an endpoint, put the logic in a service and expose it from a blueprint in `routes/` (registered in `dinnerplate/__init__.py`).

## License

MIT License - Feel free to use and modify!
