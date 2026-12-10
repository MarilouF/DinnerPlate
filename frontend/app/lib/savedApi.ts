import type { Recipe } from "../types/recipe";
import { apiFetch } from "./apiFetch";

/** Saved recipes, least recently saved first (the Saved Recipes page). */
export const fetchSavedRecipes = (): Promise<Recipe[]> => apiFetch<Recipe[]>("/saved");

/** Marks a recipe saved; idempotent (re-saving is harmless). */
export const saveRecipe = (id: string): Promise<Recipe> =>
  apiFetch<Recipe>(`/saved/${encodeURIComponent(id)}`, { method: "PUT" });

/** Unsaves a recipe; the recipe itself stays in the catalog. Idempotent. */
export const unsaveRecipe = (id: string): Promise<Recipe> =>
  apiFetch<Recipe>(`/saved/${encodeURIComponent(id)}`, { method: "DELETE" });

/** Unsaves every recipe; no recipe is deleted from the catalog. Always succeeds. */
export const clearSavedRecipes = (): Promise<{ message: string }> =>
  apiFetch<{ message: string }>("/saved", { method: "DELETE" });