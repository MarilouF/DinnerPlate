'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecipeListProps } from "../types/recipe";

function RecipeList({ recipes, onEdit, onDelete }: RecipeListProps) {
  if (recipes.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        <h2 className="text-xl font-semibold text-foreground">No recipes yet</h2>
        <p className="mt-1">Add your first recipe to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
      {recipes.map((recipe) => (
        <Card key={recipe.id}>
          <CardHeader>
            <CardTitle>{recipe.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-muted-foreground">
            <p>
              ⏱️ Prep: {recipe.prep_time_minutes}min | Cook:{" "}
              {recipe.cook_time_minutes}min
            </p>
            <p>🍽️ Servings: {recipe.servings}</p>
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm" onClick={() => onEdit(recipe)}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => recipe.id && onDelete(recipe.id)}
            >
              Delete
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default RecipeList;
