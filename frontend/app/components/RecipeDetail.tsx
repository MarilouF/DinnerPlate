'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
      <div className="py-12 text-center text-muted-foreground">
        <h2 className="text-xl font-semibold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">{recipeData.name}</h2>
        {recipeData.id !== undefined && (
          <Button onClick={() => onEdit(recipeData.id!)}>Edit</Button>
        )}
      </div>

      {recipeData.description && (
        <p className="leading-relaxed text-muted-foreground">{recipeData.description}</p>
      )}

      <Card>
        <CardContent className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
          <div>
            <strong className="block text-sm font-medium text-muted-foreground">Prep Time</strong>
            <span className="text-lg">⏱️ {recipeData.prep_time_minutes} min</span>
          </div>
          <div>
            <strong className="block text-sm font-medium text-muted-foreground">Cook Time</strong>
            <span className="text-lg">🔥 {recipeData.cook_time_minutes} min</span>
          </div>
          <div>
            <strong className="block text-sm font-medium text-muted-foreground">Servings</strong>
            <span className="text-lg">🍽️ {recipeData.servings}</span>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">Instructions</h3>
        <Card>
          <CardContent className="leading-loose whitespace-pre-line">
            {recipeData.instructions}
          </CardContent>
        </Card>
      </section>

      {ingredientsData.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-lg font-semibold">Ingredients</h3>
          <ul className="divide-y divide-border">
            {ingredientsData.map((ingredient) => (
              <li key={ingredient.id} className="flex justify-between py-2">
                <span>{ingredient.quantity} {ingredient.unit}</span>
                <strong className="font-medium">{ingredient.name}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default RecipeDetail;
