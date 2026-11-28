"""
Database models for the recipes application
"""

from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime

Base = declarative_base()

class Category(Base):
    """Recipe categories"""
    __tablename__ = 'categories'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Category {self.name}>'

class Recipe(Base):
    """Recipe model"""
    __tablename__ = 'recipes'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    category_id = Column(Integer, ForeignKey('categories.id'), nullable=False)
    instructions = Column(Text)
    prep_time_minutes = Column(Integer, default=0)
    cook_time_minutes = Column(Integer, default=0)
    servings = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship to ingredients (one-to-many)
    ingredients = relationship('Ingredient', back_populates='recipe')
    
    def __repr__(self):
        return f'<Recipe {self.name}>'

class Ingredient(Base):
    """Ingredient model"""
    __tablename__ = 'ingredients'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    quantity = Column(String(50), nullable=False)  # e.g., "2", "1/2 cup"
    unit = Column(String(50))  # e.g., "cups", "grams", "pieces"
    recipe_id = Column(Integer, ForeignKey('recipes.id'), nullable=False)
    
    # Relationship to recipes (many-to-one)
    recipe = relationship('Recipe', back_populates='ingredients')
    
    def __repr__(self):
        return f'<Ingredient {self.name} for Recipe {self.recipe_id}>'
