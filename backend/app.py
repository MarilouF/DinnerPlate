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
from api_types import EffortOptions, DurationOptions, RecipeTypeOptions, Recipe
import keep_service
from recipe_payload import validate_recipe_payload
from sqlalchemy import func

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


class Recipe(db.Model):
    """Recipe model - matches frontend Recipe type."""
    __tablename__ = 'recipes'

    id = db.Column(db.String(100), primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    instructions = db.Column(db.Text, nullable=False)
    
    # NEW fields to match frontend Recipe type
    staple_ingredients = db.Column(db.JSON, nullable=False)
    required_ingredients = db.Column(db.JSON, nullable=False)
    prep_time_minutes = db.Column(db.Integer, nullable=False)
    cook_time_minutes = db.Column(db.Integer, nullable=False)
    effort = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    type = db.Column(db.String(50), nullable=False)

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary matching frontend Recipe type."""
        return {
            "id": self.id,
            "name": self.name,
            "instructions": self.instructions,
            "stapleIngredients": self.staple_ingredients or [],
            "requiredIngredients": self.required_ingredients or [],
            "prepTimeMinutes": self.prep_time_minutes,
            "cookTimeMinutes": self.cook_time_minutes,
            "effort": self.effort,
            "duration": self.duration,
            "type": self.type,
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
        result.append(recipe_dict)

    return jsonify(result), 200


@app.route('/api/recipes/<recipe_id>', methods=['GET'])
def get_recipe(recipe_id):
    """Get a specific recipe"""
    recipe = db.session.get(Recipe, recipe_id)

    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    return jsonify(recipe.to_dict()), 200


@app.route('/api/recipes', methods=['POST'])
def create_recipe():
    """Create a recipe. The id is generated from the name; the body must not need one."""
    values, errors = validate_recipe_payload(request.get_json(silent=True))
    if errors:
        return jsonify({'error': 'Invalid recipe', 'fields': errors}), 400

    conflict = db.session.get(Recipe, values['id']) or Recipe.query.filter(
        func.lower(Recipe.name) == values['name'].lower()
    ).first()
    if conflict:
        return jsonify({
            'error': 'A recipe with this name already exists.',
            'fields': {'name': 'A recipe with this name already exists.'},
        }), 409

    new_recipe = Recipe(**values)
    db.session.add(new_recipe)
    db.session.commit()

    return jsonify(new_recipe.to_dict()), 201


@app.route('/api/recipes/<recipe_id>', methods=['PUT'])
def update_recipe(recipe_id):
    """Replace a recipe's fields. The id never changes, even when the name does."""
    recipe = db.session.get(Recipe, recipe_id)
    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    values, errors = validate_recipe_payload(request.get_json(silent=True))
    if errors:
        return jsonify({'error': 'Invalid recipe', 'fields': errors}), 400

    conflict = Recipe.query.filter(
        func.lower(Recipe.name) == values['name'].lower(),
        Recipe.id != recipe_id,
    ).first()
    if conflict:
        return jsonify({
            'error': 'A recipe with this name already exists.',
            'fields': {'name': 'A recipe with this name already exists.'},
        }), 409

    values.pop('id')
    for column, value in values.items():
        setattr(recipe, column, value)
    db.session.commit()

    return jsonify(recipe.to_dict()), 200


@app.route('/api/recipes/<recipe_id>', methods=['DELETE'])
def delete_recipe(recipe_id):
    """Delete a recipe"""
    recipe = db.session.get(Recipe, recipe_id)

    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    db.session.delete(recipe)
    db.session.commit()

    return jsonify({'message': 'Recipe deleted successfully'}), 200


@app.route('/api/keep/recipes/<recipe_id>/ingredients', methods=['POST'])
def add_recipe_ingredients_to_keep(recipe_id):
    """Append a recipe's required ingredients to the configured Google Keep list"""
    if not keep_service.is_configured():
        return jsonify({'error': 'Google Keep is not configured'}), 503

    recipe = db.session.get(Recipe, recipe_id)
    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404

    try:
        result = keep_service.add_items(recipe.required_ingredients or [])
    except Exception:
        app.logger.exception('Failed to add ingredients to Google Keep')
        return jsonify({'error': 'Failed to update Google Keep'}), 502

    return jsonify(result), 200


if __name__ == '__main__':
    # Create database tables on startup
    with app.app_context():
        db.create_all()

    app.run(debug=False, host='0.0.0.0', port=5000)
