import type { Recipe } from '../types/recipe';

export const updateRecipeCallback: (recipe: Recipe) => Promise<Recipe> = async (recipe: Recipe): Promise<Recipe> => {
  try {
    const response = await fetch(`/api/recipes/${recipe.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(recipe),
    });
    return await response.json();
  } catch (error) {
    console.error('Error updating recipe:', error);
    return recipe;
  }
};
