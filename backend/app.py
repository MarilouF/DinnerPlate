"""
Cooking Recipes Backend Application
Flask API for managing recipes with PostgreSQL
"""

import os
from flask import Flask, jsonify, request, Response
from flask_cors import CORS
from flask_migrate import Migrate
from dotenv import load_dotenv
from flask_sqlalchemy import SQLAlchemy
from typing import List, Dict, Any, Optional
from api_types import Effort, Duration, Category, Ingredient, Recipe

# Load environment variables
# Try .env.local first (for local development), then fall back to .env
if os.path.exists('.env.local'):
    load_dotenv('.env.local')
else:
    load_dotenv()

# Initialize Flask application
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://recipes_user:recipes_password@postgres:5432/recipes_db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize Flask extensions
db = SQLAlchemy(app)
Migrate(app, db)

# Configure CORS to allow requests from the frontend container
CORS(app, origins=["http://localhost:3000", "http://backend:3000", "http://frontend:3000"])


# Models - Updated to match frontend types
class Category(db.Model):
    """Category model - matches frontend Category type."""
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    created_at = db.Column(db.DateTime, default=db.func.now())

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary matching frontend Category type."""
        return {"id": self.id, "name": self.name}


class Recipe(db.Model):
    """Recipe model - matches frontend Recipe type."""
    __tablename__ = 'recipes'

    id = db.Column(db.Integer, primary_key=True)  # Will be changed to String in migration
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)  # Deprecated but kept for backward compatibility
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=False)  # Deprecated but kept
    instructions = db.Column(db.Text, nullable=True)
    prep_time_minutes = db.Column(db.Integer, default=0)
    cook_time_minutes = db.Column(db.Integer, default=0)
    servings = db.Column(db.Integer, default=1)  # Deprecated but kept
    created_at = db.Column(db.DateTime, default=db.func.now())  # Deprecated but kept
    
    # NEW fields to match frontend Recipe type
    staple_ingredients = db.Column(db.Text, nullable=True)  # JSON/text array
    required_ingredients = db.Column(db.Text, nullable=True)  # JSON/text array
    effort = db.Column(db.String(50), nullable=True)  # 'Easy', 'Involved', 'Demanding'
    duration = db.Column(db.String(50), nullable=True)  # 'Quick', 'Timely', 'Slow Cooker'
    type = db.Column(db.String(50), nullable=True)  # 'Main Meal', 'Side Dish', 'Dessert'

    # Relationship to category
    category = db.relationship("Category", backref="recipes")

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary matching frontend Recipe type."""
        return {
            "id": self.id,
            "name": self.name,
            "instructions": self.instructions,
            "stapleIngredients": [],
            "requiredIngredients": [],
            "prepTimeMinutes": self.prep_time_minutes,
            "cookTimeMinutes": self.cook_time_minutes,
            "effort": Effort.EASY,
            "duration": Duration.QUICK,
            "type": "Main Meal",
        }


class Ingredient(db.Model):
    """Ingredient model - matches frontend Ingredient type."""
    __tablename__ = 'ingredients'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.String(50), nullable=False)
    unit = db.Column(db.String(50), nullable=True)
    recipe_id = db.Column(db.Integer, db.ForeignKey('recipes.id'), nullable=False)

    # Relationship to recipe
    recipe = db.relationship("Recipe", backref="ingredients")

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary matching frontend Ingredient type."""
        return {
            "id": self.id,
            "name": self.name,
            "quantity": self.quantity,
            "unit": self.unit,
        }


# Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'}), 200

@app.route('/api/recipes', methods=['GET'])
def get_recipes():
    """Get all recipes"""
    recipes = Recipe.query.all()

    # Convert to frontend format
    result = []
    for r in recipes:
        recipe_dict = r.to_dict()
        # Add ingredients
        recipe_dict["stapleIngredients"] = [i["name"] for i in r.ingredients]
        recipe_dict["requiredIngredients"] = [i["name"] for i in r.ingredients]
        result.append(recipe_dict)

    return jsonify(result), 200


@app.route('/api/recipes/<int:recipe_id>', methods=['GET'])
def get_recipe(recipe_id):
    """Get a specific recipe"""
    recipe = Recipe.query.get(recipe_id)

    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    recipe_dict = recipe.to_dict()
    recipe_dict["ingredients"] = [i.to_dict() for i in recipe.ingredients]

    return jsonify(recipe_dict), 200


@app.route('/api/recipes', methods=['POST'])
def create_recipe():
    """Create a new recipe"""
    data = request.get_json()

    new_recipe = Recipe(
        name=data['name'],
        description=data.get('description', ''),
        category_id=data.get('category_id', 1),
        instructions=data.get('instructions', ''),
        prep_time_minutes=data.get('prepTimeMinutes', 0),
        cook_time_minutes=data.get('cookTimeMinutes', 0),
        servings=data.get('servings', 1)
    )

    db.session.add(new_recipe)
    db.session.commit()

    return jsonify(new_recipe.to_dict()), 201


@app.route('/api/recipes/<int:recipe_id>', methods=['PUT'])
def update_recipe(recipe_id):
    """Update an existing recipe"""
    recipe = Recipe.query.get(recipe_id)

    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    data = request.get_json()

    recipe.name = data.get('name', recipe.name)
    recipe.description = data.get('description', recipe.description)
    recipe.category_id = data.get('category_id', recipe.category_id)
    recipe.instructions = data.get('instructions', recipe.instructions)
    recipe.prep_time_minutes = data.get('prepTimeMinutes', recipe.prep_time_minutes)
    recipe.cook_time_minutes = data.get('cookTimeMinutes', recipe.cook_time_minutes)
    recipe.servings = data.get('servings', recipe.servings)

    db.session.commit()

    return jsonify(recipe.to_dict()), 200


@app.route('/api/recipes/<int:recipe_id>', methods=['DELETE'])
def delete_recipe(recipe_id):
    """Delete a recipe"""
    recipe = Recipe.query.get(recipe_id)

    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    db.session.delete(recipe)
    db.session.commit()

    return jsonify({'message': 'Recipe deleted successfully'}), 200


@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Get all categories"""
    categories = Category.query.all()

    return jsonify([c.to_dict() for c in categories]), 200


@app.route('/api/categories', methods=['POST'])
def create_category():
    """Create a new category"""
    data = request.get_json()

    new_category = Category(name=data['name'])
    db.session.add(new_category)
    db.session.commit()

    return jsonify(new_category.to_dict()), 201


@app.route('/api/ingredients', methods=['GET'])
def get_ingredients():
    """Get all ingredients"""
    ingredients = Ingredient.query.all()

    return jsonify([i.to_dict() for i in ingredients]), 200


@app.route('/api/ingredients', methods=['POST'])
def create_ingredient():
    """Create a new ingredient"""
    data = request.get_json()

    new_ingredient = Ingredient(
        name=data['name'],
        quantity=data['quantity'],
        unit=data.get('unit', ''),
        recipe_id=data['recipe_id']
    )

    db.session.add(new_ingredient)
    db.session.commit()

    return jsonify(new_ingredient.to_dict()), 201


if __name__ == '__main__':
    # Create database tables on startup
    with app.app_context():
        db.create_all()

    app.run(debug=False, host='0.0.0.0', port=5000)
