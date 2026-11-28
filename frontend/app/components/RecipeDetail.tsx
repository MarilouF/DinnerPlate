'use client';

import { useState, useEffect } from 'react';
import type { Recipe, Ingredient } from '../types/recipe';

interface RecipeDetailProps {
  recipe: Recipe;
  ingredients: Ingredient[];
  onEdit: (id: number) => void;
}

function RecipeDetail({ recipe, ingredients, onEdit }: RecipeDetailProps) {
  useEffect(() => {
    fetchRecipeDetails();
  }, []);

  const fetchRecipeDetails = async () => {
    try {
      const recipeRes = await fetch(`/api/recipes/${recipe.id}`);
      const recipeData: Recipe = await recipeRes.json();
      
      const ingredientsRes = await fetch(`/api/ingredients?recipe_id=${recipe.id}`);
      const ingredientsData: Ingredient[] = await ingredientsRes.json();
      
      // Update recipe with fresh data
      setRecipe(recipeData);
      setIngredients(ingredientsData);
    } catch (error) {
      console.error('Error fetching recipe details:', error);
    }
  };

  const [recipeData, setRecipe] = useState<Recipe>(recipe);
  const [ingredientsData, setIngredients] = useState<Ingredient[]>(ingredients);

  if (!recipeData) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>{recipeData.name}</h2>
        {recipeData.id !== undefined && (
          <button 
            onClick={() => onEdit(recipeData.id!)}
            style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Edit
          </button>
        )}
      </div>

      {recipeData.description && (
        <p style={{ marginBottom: '20px', color: '#555', lineHeight: '1.6' }}>{recipeData.description}</p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <div>
          <strong style={{ display: 'block', color: '#666', fontSize: '0.9em' }}>Prep Time</strong>
          <span style={{ fontSize: '1.2em' }}>⏱️ {recipeData.prep_time_minutes} min</span>
        </div>
        <div>
          <strong style={{ display: 'block', color: '#666', fontSize: '0.9em' }}>Cook Time</strong>
          <span style={{ fontSize: '1.2em' }}>🔥 {recipeData.cook_time_minutes} min</span>
        </div>
        <div>
          <strong style={{ display: 'block', color: '#666', fontSize: '0.9em' }}>Servings</strong>
          <span style={{ fontSize: '1.2em' }}>🍽️ {recipeData.servings}</span>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '10px' }}>Instructions</h3>
        <div style={{ padding: '15px', backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '8px', lineHeight: '1.8' }}>
          {recipeData.instructions}
        </div>
      </div>

      {ingredientsData.length > 0 && (
        <div>
          <h3 style={{ marginBottom: '10px' }}>Ingredients</h3>
          <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
            {ingredientsData.map((ingredient) => (
              <li key={ingredient.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                <span>{ingredient.quantity} {ingredient.unit}</span>
                <strong>{ingredient.name}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default RecipeDetail;
