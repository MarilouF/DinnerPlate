"""
Database seeder script.

Populates the database with sample data. Idempotent: rows are upserted by id,
so it is safe to run again; recipes you created yourself are left untouched.

Run it manually (it does not run on container start):
    Docker:  docker compose exec backend python seeds/seed_database.py
    Local:   cd backend && python seeds/seed_database.py
"""

import json
import sys
from pathlib import Path

SEEDS_DIR = Path(__file__).resolve().parent

# Make the backend package importable when run as a script.
sys.path.insert(0, str(SEEDS_DIR.parent))

from app import app  # noqa: E402
from dinnerplate.domain.ingredients import ingredient_object  # noqa: E402
from dinnerplate.extensions import db  # noqa: E402
from dinnerplate.models.recipe import Recipe  # noqa: E402
from dinnerplate.services.staples import remember_staples  # noqa: E402


def load_json(name):
    with open(SEEDS_DIR / name, 'r', encoding='utf-8') as f:
        return json.load(f)


def to_ingredient_objects(items):
    """Seed JSON keeps the simple string form; storage needs {name, quantity, unit}."""
    objects = []
    for item in items:
        if isinstance(item, dict):
            objects.append(ingredient_object(item.get('name', ''), item.get('quantity'), item.get('unit')))
        else:
            objects.append(ingredient_object(str(item)))
    return objects


def load_seed_data():
    """Upsert recipes from the seeds directory."""
    with app.app_context():
        recipes_data = load_json('recipes.json')
        for recipe_data in recipes_data:
            staples = to_ingredient_objects(recipe_data.get('stapleIngredients', []))
            required = to_ingredient_objects(recipe_data.get('requiredIngredients', []))
            db.session.merge(Recipe(
                id=str(recipe_data['id']),
                name=recipe_data['name'],
                instructions=recipe_data['instructions'],
                staple_ingredients=staples,
                required_ingredients=required,
                prep_time_minutes=recipe_data['prepTimeMinutes'],
                cook_time_minutes=recipe_data['cookTimeMinutes'],
                effort=recipe_data.get('effort', 'Easy'),
                duration=recipe_data.get('duration', 'Quick'),
                type=recipe_data.get('type', 'Main Meal'),
            ))
            remember_staples(staples)
        db.session.commit()
        print(f"Loaded {len(recipes_data)} recipes")

        print("✅ Sample data seeded successfully!")


if __name__ == '__main__':
    load_seed_data()
