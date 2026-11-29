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

from app import db, app, Category, Recipe, Ingredient  # noqa: E402


def load_json(name):
    with open(SEEDS_DIR / name, 'r', encoding='utf-8') as f:
        return json.load(f)


def load_seed_data():
    """Upsert categories, recipes and ingredients from the seeds directory."""
    with app.app_context():
        categories_data = load_json('categories.json')
        for cat_data in categories_data:
            db.session.merge(Category(id=cat_data['id'], name=cat_data['name']))
        db.session.commit()
        print(f"Loaded {len(categories_data)} categories")

        recipes_data = load_json('recipes.json')
        for recipe_data in recipes_data:
            db.session.merge(Recipe(
                id=str(recipe_data['id']),
                name=recipe_data['name'],
                instructions=recipe_data['instructions'],
                staple_ingredients=recipe_data.get('stapleIngredients', []),
                required_ingredients=recipe_data.get('requiredIngredients', []),
                prep_time_minutes=recipe_data['prepTimeMinutes'],
                cook_time_minutes=recipe_data['cookTimeMinutes'],
                effort=recipe_data.get('effort', 'Easy'),
                duration=recipe_data.get('duration', 'Quick'),
                type=recipe_data.get('type', 'Main Meal'),
                category_id=recipe_data['category_id'],
            ))
        db.session.commit()
        print(f"Loaded {len(recipes_data)} recipes")

        ingredients_data = load_json('ingredients.json')
        for ing_data in ingredients_data:
            db.session.merge(Ingredient(
                id=ing_data['id'],
                name=ing_data['name'],
                quantity=ing_data['quantity'],
                unit=ing_data['unit'],
                recipe_id=ing_data['recipe_id'],
            ))
        db.session.commit()
        print(f"Loaded {len(ingredients_data)} ingredients")

        print("✅ Sample data seeded successfully!")


if __name__ == '__main__':
    load_seed_data()
