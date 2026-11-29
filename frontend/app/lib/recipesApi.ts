import { notFound } from "next/navigation";
import type { NewRecipe, Recipe } from "../types/recipe";
import { apiFetch, isNotFound } from "./apiFetch";

/** Lists recipes; `query` filters by name or ingredient on the backend (case- and accent-insensitive). */
export const fetchRecipes = (query?: string): Promise<Recipe[]> =>
  apiFetch<Recipe[]>(query ? `/recipes?q=${encodeURIComponent(query)}` : "/recipes");

/** Fetches a recipe; renders the nearest not-found page if the backend has no such id. */
export const fetchRecipe = async (id: string): Promise<Recipe> => {
  try {
    return await apiFetch<Recipe>(`/recipes/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isNotFound(error)) notFound(); // throws; never returns
    throw error;
  }
};

/** Creates a recipe; the backend generates its id from the name. */
export const createRecipe = (recipe: NewRecipe): Promise<Recipe> =>
  apiFetch<Recipe>("/recipes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(recipe),
  });

/** Replaces a recipe's fields; its id stays the same even if the name changes. */
export const updateRecipe = (id: string, recipe: NewRecipe): Promise<Recipe> =>
  apiFetch<Recipe>(`/recipes/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(recipe),
  });

/** Deletes a recipe. Already gone (404) counts as success. */
export const removeRecipe = async (id: string): Promise<void> => {
  try {
    await apiFetch(`/recipes/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
};
