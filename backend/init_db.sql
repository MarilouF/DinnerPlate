-- Initialize recipes database
-- This script creates the database and tables

CREATE DATABASE recipes_db
  WITH 
  OWNER = recipes_user
  ENCODING = 'UTF8'
  LC_COLLATE = 'C'
  LC_CTYPE = 'C'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

\c recipes_db

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS ingredients CASCADE;
DROP TABLE IF EXISTS recipes CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

-- Create categories table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create recipes table
CREATE TABLE recipes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    instructions TEXT,
    prep_time_minutes INTEGER DEFAULT 0,
    cook_time_minutes INTEGER DEFAULT 0,
    servings INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create ingredients table
CREATE TABLE ingredients (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    quantity VARCHAR(50) NOT NULL,
    unit VARCHAR(50),
    recipe_id INTEGER NOT NULL REFERENCES recipes(id)
);

-- Insert default categories
INSERT INTO categories (name) VALUES 
    ('Desserts'),
    ('Main Courses'),
    ('Appetizers'),
    ('Salads'),
    ('Soups'),
    ('Vegetarian');

-- Insert a sample recipe
INSERT INTO recipes (name, description, category_id, instructions, prep_time_minutes, cook_time_minutes, servings) 
VALUES (
    'Classic Chocolate Chip Cookies',
    'Delicious homemade chocolate chip cookies that are crispy on the edges and chewy in the middle.',
    1,
    '1. Preheat oven to 375°F (190°C).
2. In a medium bowl, mix butter and sugar until fluffy.
3. Add eggs one at a time, mixing well after each.
4. In another bowl, whisk together flour, baking soda, and salt.
5. Gradually add dry ingredients to wet ingredients.
6. Stir in chocolate chips.
7. Drop rounded tablespoons of dough onto ungreased baking sheets.
8. Bake for 9-11 minutes or until golden brown.
9. Cool on baking sheet for 2 minutes, then remove to wire rack to cool completely.',
    12, 9, 24
);

-- Insert ingredients for the sample recipe
INSERT INTO ingredients (name, quantity, unit, recipe_id) VALUES
    ('Butter', '1', 'cup', 1),
    ('White Sugar', '1/2', 'cup', 1),
    ('Brown Sugar', '1/2', 'cup', 1),
    ('Eggs', '2', 'pieces', 1),
    ('Vanilla Extract', '2', 'tsp', 1),
    ('All-Purpose Flour', '2 1/4', 'cups', 1),
    ('Baking Soda', '1', 'tsp', 1),
    ('Salt', '1', 'tsp', 1),
    ('Chocolate Chips', '2', 'cups', 1);
