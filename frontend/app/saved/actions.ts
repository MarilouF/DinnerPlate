"use server";

import { revalidatePath } from "next/cache";
import {
  clearSavedRecipes,
  saveRecipe as putSavedRecipe,
  unsaveRecipe as deleteSavedRecipe,
} from "../lib/savedApi";
import type { SavedActionState } from "../types/recipe";

const FAILURE: SavedActionState = { status: "error", message: "Something went wrong" };

/**
 * Marks a recipe saved. This is the save half of the "Add ingredients" flow:
 * it must succeed on its own, independent of the Google Keep push.
 */
export async function saveRecipeToSavedList(recipeId: string): Promise<void> {
  await putSavedRecipe(recipeId);
}

/** Unsaves one recipe from the Saved Recipes page. */
export async function unsaveSavedRecipe(
  recipeId: string,
  _prev: SavedActionState,
): Promise<SavedActionState> {
  try {
    await deleteSavedRecipe(recipeId);
  } catch (error) {
    console.error("Error unsaving recipe:", error);
    return { ...FAILURE, message: "Couldn't remove the recipe" };
  }
  revalidatePath("/saved");
  return { status: "success" };
}

/** Unsaves every saved recipe; recipes stay in the catalog. */
export async function clearSavedList(
  _prev: SavedActionState,
): Promise<SavedActionState> {
  try {
    await clearSavedRecipes();
  } catch (error) {
    console.error("Error clearing the saved list:", error);
    return { ...FAILURE, message: "Couldn't clear the saved list" };
  }
  revalidatePath("/saved");
  return { status: "success" };
}