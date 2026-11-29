import { notFound } from "next/navigation";
import type { NewRecipe, Recipe } from "../types/recipe";
import { apiFetch, isNotFound } from "./apiFetch";
import { writeFilters, type RecipeFilters } from "./recipeFilters";

type RecipeListOptions = {
  /** Searches name and ingredients (case- and accent-insensitive). */
  query?: string;
  /** OR within a category, AND across categories. */
  filters?: RecipeFilters;
};

const listParams = ({ query, filters }: RecipeListOptions) => {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (filters) writeFilters(params, filters);
  return params;
};

const withSearch = (path: string, params: URLSearchParams) => {
  const search = params.toString();
  return search ? `${path}?${search}` : path;
};

/** Lists recipes; searching and filtering happen on the backend. */
export const fetchRecipes = (options: RecipeListOptions = {}): Promise<Recipe[]> =>
  apiFetch<Recipe[]>(withSearch("/recipes", listParams(options)));

/**
 * A random recipe among those `fetchRecipes(options)` would list, or null if none match.
 * `excludeId` is skipped unless it's the only match.
 */
export const fetchRandomRecipe = async ({
  excludeId,
  ...options
}: RecipeListOptions & { excludeId?: string }): Promise<Recipe | null> => {
  const params = listParams(options);
  if (excludeId) params.set("exclude", excludeId);
  try {
    return await apiFetch<Recipe>(withSearch("/recipes/random", params));
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
};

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

/** Ingredients saved as a staple before (normalized names). */
export const fetchKnownStaples = (): Promise<string[]> => apiFetch<string[]>("/staples");

/** Uploads an image file; resolves to its id. */
export const uploadImage = async (file: File): Promise<string> => {
  const body = new FormData();
  body.append("image", file);
  const { id } = await apiFetch<{ id: string }>("/images", { method: "POST", body });
  return id;
};

/** Deletes an uploaded image. Already gone (404) counts as success. */
export const deleteImage = async (id: string): Promise<void> => {
  try {
    await apiFetch(`/images/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
};

/** Deletes a recipe. Already gone (404) counts as success. */
export const removeRecipe = async (id: string): Promise<void> => {
  try {
    await apiFetch(`/recipes/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
};
