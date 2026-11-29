"use server";

import { getSearchQuery } from "../components/RecipeCatalog/searchQuery";
import { parseFilters } from "../lib/recipeFilters";
import { applyPickWeights } from "../lib/pickWeights";
import { fetchRandomRecipe } from "../lib/recipesApi";
import type { Recipe } from "../types/recipe";

export type RandomRecipeResult =
  | { status: "ok"; recipe: Recipe; /** Shown without links/actions. */ preview?: boolean }
  | { status: "empty" }
  | { status: "error" };

/**
 * Picks a random recipe matching the catalog's current search and filters.
 * @param search the catalog's URL query string (e.g. "?q=feta&duration=Quick")
 * @param excludeId the recipe currently shown, so "Other recipe" changes it
 */
export async function pickRandomRecipe(
  search: string,
  excludeId?: string,
): Promise<RandomRecipeResult> {
  const params = new URLSearchParams(search);
  try {
    const recipe = await fetchRandomRecipe({
      query: getSearchQuery(Object.fromEntries(params)),
      filters: parseFilters(params),
      excludeId,
    });
    return applyPickWeights(recipe ? { status: "ok", recipe } : { status: "empty" });
  } catch (error) {
    console.error("Error picking a random recipe:", error);
    return { status: "error" };
  }
}
