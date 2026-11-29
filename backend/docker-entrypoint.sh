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
from app import db, app
with app.app_context():
    db.create_all()
print('Tables created successfully')
"

# Load sample data from seeds directory
echo "Loading sample data..."
python /app/seeds/seed_database.py

# Verify tables were created
echo "Verifying tables..."
psql postgresql://recipes_user:recipes_password@postgres:5432/recipes_db -c "\dt" 2>/dev/null || echo "Could not verify tables"

# Run the application (no debug mode in container)
echo "Starting Flask application..."
exec python -c "from app import app; app.run(host='0.0.0.0', port=5000, debug=False)"
