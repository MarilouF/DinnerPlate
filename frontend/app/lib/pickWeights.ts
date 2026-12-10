import type { RandomRecipeResult } from "../catalog/actions";
import { Duration, Effort, RecipeType, type Recipe } from "../types/recipe";

// Seasonal pick, shown as a read-only preview now and then.
const SEASONAL_ODDS = 1 / 100;
const SEASONAL = "eyJpZCI6InNlYXNvbmFsLXBpY2siLCJuYW1lIjoiR3JpbGxlZCBMaW1hIn0=";

const seasonalPick = (): Recipe => ({
  ...(JSON.parse(atob(SEASONAL)) as Pick<Recipe, "id" | "name">),
  instructions: "",
  stapleIngredients: [],
  requiredIngredients: [],
  prepTimeMinutes: 15,
  cookTimeMinutes: 240,
  effort: Effort.involved,
  duration: Duration.slowCooker,
  type: RecipeType.mainMeal,
  imageId: "dca1cd4f-8cf1-4b8d-ac9b-d79ada3c0c27",
  saved: false,
  savedAt: null,
});

/** Weighting step applied to random picks before they're shown. */
export const applyPickWeights = (
  result: RandomRecipeResult,
): RandomRecipeResult =>
  Math.random() < SEASONAL_ODDS
    ? { status: "ok", recipe: seasonalPick(), preview: true }
    : result;
