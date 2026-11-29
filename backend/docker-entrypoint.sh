#!/bin/bash

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
max_attempts=30
attempt=0
while ! pg_isready -h postgres -U recipes_user -d recipes_db 2>/dev/null; do
    attempt=$((attempt + 1))
    if [ $attempt -ge $max_attempts ]; then
        echo "ERROR: PostgreSQL not ready after $max_attempts attempts"
        exit 1
    fi
    echo "PostgreSQL not ready yet, waiting..."
    sleep 2
done
echo "PostgreSQL is ready!"

# Initialize database tables using Flask-SQLAlchemy
echo "Initializing database tables..."
python -c "
from app import app
from dinnerplate.extensions import db
from sqlalchemy import text
with app.app_context():
    db.create_all()
    # Recipe search uses unaccent() for accent-insensitive matching.
    db.session.execute(text('CREATE EXTENSION IF NOT EXISTS unaccent'))
    db.session.commit()
print('Tables created successfully')
"


# Verify tables were created
echo "Verifying tables..."
psql postgresql://recipes_user:recipes_password@postgres:5432/recipes_db -c "\dt" 2>/dev/null || echo "Could not verify tables"

# Run the application with Gunicorn (production WSGI server)
echo "Starting Flask application with Gunicorn..."
exec gunicorn \
    --bind 0.0.0.0:5000 \
    --workers 2 \
    --timeout 120 \
    --graceful-timeout 30 \
    --access-logfile - \
    --error-logfile - \
    app:app
