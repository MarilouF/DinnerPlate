"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addRecipe, fetchRecipes } from "../../lib/fetchRecipes";
import {
  Duration,
  Effort,
  RecipeType,
  type CreateRecipeState,
  type Recipe,
  type RecipeDraft,
} from "../../types/recipe";

const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isOneOf = <T extends string>(values: Record<string, T>, value: string): value is T =>
  (Object.values(values) as string[]).includes(value);

const isValidMinutes = (value: number | null) =>
  value !== null && Number.isInteger(value) && value >= 0;

export async function createRecipe(
  _prev: CreateRecipeState,
  draft: RecipeDraft,
): Promise<CreateRecipeState> {
  const errors: NonNullable<CreateRecipeState["errors"]> = {};
  const name = draft.name.trim();
  const id = slugify(name);

  if (!name) {
    errors.name = "Title is required.";
  } else {
    const recipes = await fetchRecipes();
    const conflict = recipes.some(
      (recipe) =>
        recipe.id === id || recipe.name.toLowerCase() === name.toLowerCase(),
    );
    if (conflict) errors.name = "A recipe with this name already exists.";
  }
  if (!isOneOf(RecipeType, draft.type)) errors.type = "Type is required.";
  if (!isOneOf(Effort, draft.effort)) errors.effort = "Effort is required.";
  if (!isOneOf(Duration, draft.duration)) errors.duration = "Duration is required.";
  if (!isValidMinutes(draft.prepTimeMinutes))
    errors.prepTimeMinutes = "Prep time is required.";
  if (!isValidMinutes(draft.cookTimeMinutes))
    errors.cookTimeMinutes = "Cook time is required.";

  if (Object.keys(errors).length > 0) return { errors };

  const ingredients = draft.ingredients
    .map((ingredient) => ({ ...ingredient, name: ingredient.name.trim() }))
    .filter((ingredient) => ingredient.name);

  const recipe: Recipe = {
    id,
    name,
    instructions: draft.instructions.trim(),
    requiredIngredients: ingredients.filter((i) => !i.staple).map((i) => i.name),
    stapleIngredients: ingredients.filter((i) => i.staple).map((i) => i.name),
    prepTimeMinutes: draft.prepTimeMinutes as number,
    cookTimeMinutes: draft.cookTimeMinutes as number,
    effort: draft.effort as Effort,
    duration: draft.duration as Duration,
    type: draft.type as RecipeType,
  };

  // TODO: Replace with the real backend call once the API supports this shape.
  await addRecipe(recipe);

  revalidatePath("/catalog");
  redirect(`/catalog/${id}`);
}
