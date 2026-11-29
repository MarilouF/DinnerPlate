"""
Database seeder script
Populates the database with sample data
"""

import json
import sys
from os.path import dirname, abspath

# Add parent directory to path
sys.path.insert(0, abspath(dirname(dirname(__file__))))

from app import db, app, Category, Recipe, Ingredient


def load_seed_data():
    """Load and seed the database with sample data"""
    
    with app.app_context():
        # Load categories
        with open('seeds/categories.json', 'r') as f:
            categories_data = json.load(f)
        
        for cat_data in categories_data:
            cat = Category(name=cat_data['name'])
            db.session.add(cat)
        
        db.session.commit()
        print(f"Loaded {len(categories_data)} categories")
        
        # Load recipes
        with open('seeds/recipes.json', 'r') as f:
            recipes_data = json.load(f)
        
        recipe = Recipe(
            name=recipes_data['name'],
            description=recipes_data['description'],
            category_id=recipes_data['category_id'],
            instructions=recipes_data['instructions'],
            prep_time_minutes=recipes_data['prep_time_minutes'],
            cook_time_minutes=recipes_data['cook_time_minutes'],
            servings=recipes_data['servings']
        )
        db.session.add(recipe)
        db.session.flush()
        
        print(f"Loaded {recipe.id} recipe: {recipe.name}")
        
        # Load ingredients
        with open('seeds/ingredients.json', 'r') as f:
            ingredients_data = json.load(f)
        
        for ing_data in ingredients_data:
            ingredient = Ingredient(
                name=ing_data['name'],
                quantity=ing_data['quantity'],
                unit=ing_data['unit'],
                recipe_id=ing_data['recipe_id']
            )
            db.session.add(ingredient)
        
        db.session.commit()
        print(f"Loaded {len(ingredients_data)} ingredients")
        
        print("✅ Sample data seeded successfully!")


if __name__ == '__main__':
    load_seed_data()
