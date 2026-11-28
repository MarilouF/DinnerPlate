'use client';

import { useState, useEffect } from 'react';
import RecipeList from '../components/RecipeList';
import RecipeForm from '../components/RecipeForm';
import RecipeDetail from '../components/RecipeDetail';
import { updateRecipeCallback } from '../lib/recipeFormCallback';
import type { Recipe } from '../types/recipe';

function RecipeApp() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [view, setView] = useState<'list' | 'add' | 'edit' | 'detail'>('list');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const fetchRecipes = async () => {
    try {
      console.log('Fetching recipes...');
      const response = await fetch('/api/recipes');
      console.log('Response status:', response.status);
      const text = await response.text();
      console.log('Response text:', text.substring(0, 100));
      const data: Recipe[] = await response.json();
      console.log('Fetched recipes:', data);
      return data;
    } catch (error) {
      console.error('Error fetching recipes:', error);
      return [];
    }
  };

  const addRecipe = async (recipe: Recipe): Promise<Recipe> => {
    try {
      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe),
      });
      const newRecipe: Recipe = await response.json();
      return newRecipe;
    } catch (error) {
      console.error('Error adding recipe:', error);
      return { id: 0, name: '', description: '', category_id: 1, instructions: '', prep_time_minutes: 0, cook_time_minutes: 0, servings: 1 };
    }
  };

  const updateRecipe = async (recipe: Recipe): Promise<Recipe> => {
    try {
      const response = await fetch(`/api/recipes?recipe_id=${recipe.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe),
      });
      return response.json();
    } catch (error) {
      console.error('Error updating recipe:', error);
      return recipe;
    }
  };

  const deleteRecipe = async (id: number): Promise<void> => {
    try {
      await fetch(`/api/recipes?recipe_id=${id}`, { method: 'DELETE' });
      // State will be updated by the effect watching for API changes
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  useEffect(() => {
    let mounted = true;
    // Use setTimeout to avoid SSR prerender issues
    setTimeout(async () => {
      const data = await fetchRecipes();
      if (mounted) {
        setRecipes(data);
      }
    }, 0);
    return () => {
      mounted = false;
    };
  }, []);

  const handleEdit = async (recipe: Recipe): Promise<void> => {
    setSelectedRecipe(recipe);
    setView('edit');
  };

  const handleDelete = async (id: number): Promise<void> => {
    await deleteRecipe(id);
  };

  const handleAdd = async (recipe: Recipe) => {
    await addRecipe(recipe);
    setView('list');
  };

  const handleDetail = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setView('detail');
  };

  const handleBack = () => {
    setView('list');
    setSelectedRecipe(null);
  };

  const renderContent = () => {
    switch (view) {
      case 'add':
        return <RecipeForm onSubmit={handleAdd} existingRecipe={null} />;
      case 'edit':
        if (selectedRecipe) {
          return <RecipeForm onSubmit={updateRecipeCallback} existingRecipe={selectedRecipe} />;
        }
        return null;
      case 'detail':
        if (selectedRecipe) {
          return (
            <RecipeDetail
              recipe={selectedRecipe}
              ingredients={[]}
              onEdit={async (id: number): Promise<void> => {
                const recipe = await fetch(`/api/recipes/${id}`).then(r => r.json());
                setSelectedRecipe(recipe);
                setView('edit');
              }}
            />
          );
        }
        return null;
      case 'list':
      default:
        return <RecipeList recipes={recipes} onEdit={handleEdit} onDelete={handleDelete} />;
    }
  };

  return (
    <div
      style={{
        fontFamily: 'Arial, sans-serif',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '20px',
      }}
    >
      <header style={{ marginBottom: '30px', textAlign: 'center' }}>
        <h1>🍳 Cooking Recipes Manager</h1>
        <nav style={{ marginTop: '10px' }}>
          <button
            onClick={() => setView('list')}
            style={{
              marginRight: '20px',
              textDecoration: 'none',
              color: '#007bff',
              padding: '8px 16px',
              border: '1px solid #007bff',
              borderRadius: '4px',
              backgroundColor: 'transparent',
              cursor: 'pointer',
            }}
          >
            All Recipes
          </button>
          <button
            onClick={() => setView('add')}
            style={{
              textDecoration: 'none',
              color: '#007bff',
              padding: '8px 16px',
              border: '1px solid #007bff',
              borderRadius: '4px',
              backgroundColor: 'transparent',
              cursor: 'pointer',
            }}
          >
            Add Recipe
          </button>
        </nav>
      </header>

      {renderContent()}
    </div>
  );
}

export default RecipeApp;
