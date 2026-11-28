"""
Cooking Recipes Backend Application
Flask API for managing recipes with PostgreSQL
"""

import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure CORS to allow requests from the frontend container
CORS(app, origins=["http://localhost:3000", "http://backend:3000", "http://frontend:3000"])

# Database configuration
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://recipes_user:recipes_password@localhost:5432/recipes_db')

# Create database engine and session
engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
Base = declarative_base()

# Create tables
def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully")

# Models
from models import Recipe, Ingredient, Category

# Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'}), 200

@app.route('/api/recipes', methods=['GET'])
def get_recipes():
    """Get all recipes"""
    session = Session()
    recipes = session.query(Recipe).all()
    session.close()
    
    return jsonify([{
        'id': r.id,
        'name': r.name,
        'description': r.description,
        'category_id': r.category_id,
        'instructions': r.instructions,
        'prep_time_minutes': r.prep_time_minutes,
        'cook_time_minutes': r.cook_time_minutes,
        'servings': r.servings
    } for r in recipes]), 200

@app.route('/api/recipes/<int:recipe_id>', methods=['GET'])
def get_recipe(recipe_id):
    """Get a specific recipe"""
    session = Session()
    recipe = session.query(Recipe).filter_by(id=recipe_id).first()
    session.close()
    
    if not recipe:
        return jsonify({'error': 'Recipe not found'}), 404
    
    return jsonify({
        'id': recipe.id,
        'name': recipe.name,
        'description': recipe.description,
        'category_id': recipe.category_id,
        'instructions': recipe.instructions,
        'prep_time_minutes': recipe.prep_time_minutes,
        'cook_time_minutes': recipe.cook_time_minutes,
        'servings': recipe.servings
    }), 200

@app.route('/api/recipes', methods=['POST'])
def create_recipe():
    """Create a new recipe"""
    session = Session()
    data = request.get_json()
    
    try:
        new_recipe = Recipe(
            name=data['name'],
            description=data.get('description', ''),
            category_id=data.get('category_id', 1),
            instructions=data.get('instructions', ''),
            prep_time_minutes=data.get('prep_time_minutes', 0),
            cook_time_minutes=data.get('cook_time_minutes', 0),
            servings=data.get('servings', 1)
        )
        
        session.add(new_recipe)
        session.commit()
        session.flush()
        
        return jsonify({
            'id': new_recipe.id,
            'name': new_recipe.name,
            'description': new_recipe.description,
            'category_id': new_recipe.category_id,
            'instructions': new_recipe.instructions,
            'prep_time_minutes': new_recipe.prep_time_minutes,
            'cook_time_minutes': new_recipe.cook_time_minutes,
            'servings': new_recipe.servings
        }), 201
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/recipes/<int:recipe_id>', methods=['PUT'])
def update_recipe(recipe_id):
    """Update an existing recipe"""
    session = Session()
    recipe = session.query(Recipe).filter_by(id=recipe_id).first()
    
    if not recipe:
        session.close()
        return jsonify({'error': 'Recipe not found'}), 404
    
    data = request.get_json()
    
    recipe.name = data.get('name', recipe.name)
    recipe.description = data.get('description', recipe.description)
    recipe.category_id = data.get('category_id', recipe.category_id)
    recipe.instructions = data.get('instructions', recipe.instructions)
    recipe.prep_time_minutes = data.get('prep_time_minutes', recipe.prep_time_minutes)
    recipe.cook_time_minutes = data.get('cook_time_minutes', recipe.cook_time_minutes)
    recipe.servings = data.get('servings', recipe.servings)
    
    session.commit()
    session.close()
    
    return get_recipe(recipe_id)

@app.route('/api/recipes/<int:recipe_id>', methods=['DELETE'])
def delete_recipe(recipe_id):
    """Delete a recipe"""
    session = Session()
    recipe = session.query(Recipe).filter_by(id=recipe_id).first()
    
    if not recipe:
        session.close()
        return jsonify({'error': 'Recipe not found'}), 404
    
    session.delete(recipe)
    session.commit()
    session.close()
    
    return jsonify({'message': 'Recipe deleted successfully'}), 200

@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Get all categories"""
    session = Session()
    categories = session.query(Category).all()
    session.close()
    
    return jsonify([{
        'id': c.id,
        'name': c.name
    } for c in categories]), 200

@app.route('/api/categories', methods=['POST'])
def create_category():
    """Create a new category"""
    session = Session()
    data = request.get_json()
    
    try:
        new_category = Category(name=data['name'])
        session.add(new_category)
        session.commit()
        session.flush()
        
        return jsonify({
            'id': new_category.id,
            'name': new_category.name
        }), 201
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/ingredients', methods=['GET'])
def get_ingredients():
    """Get all ingredients"""
    session = Session()
    ingredients = session.query(Ingredient).all()
    session.close()
    
    return jsonify([{
        'id': i.id,
        'name': i.name,
        'quantity': i.quantity,
        'unit': i.unit,
        'recipe_id': i.recipe_id
    } for i in ingredients]), 200

# Initialize database on startup
init_db()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
