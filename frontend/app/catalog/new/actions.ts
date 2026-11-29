"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError } from "../../lib/apiFetch";
import { createRecipe as postRecipe } from "../../lib/recipesApi";
import {
  Duration,
  Effort,
  RecipeType,
  type CreateRecipeState,
  type NewRecipe,
  type RecipeDraft,
  type RequiredRecipeField,
} from "../../types/recipe";

const REQUIRED_FIELDS: RequiredRecipeField[] = [
  "name",
  "type",
  "effort",
  "duration",
  "prepTimeMinutes",
  "cookTimeMinutes",
];

const isOneOf = <T extends string>(values: Record<string, T>, value: string): value is T =>
  (Object.values(values) as string[]).includes(value);

const isValidMinutes = (value: number | null) =>
  value !== null && Number.isInteger(value) && value >= 0;

/** Quick checks for instant field errors; the backend re-validates and checks name conflicts. */
const validateDraft = (draft: RecipeDraft): CreateRecipeState["errors"] => {
  const errors: NonNullable<CreateRecipeState["errors"]> = {};
  if (!draft.name.trim()) errors.name = "Title is required.";
  if (!isOneOf(RecipeType, draft.type)) errors.type = "Type is required.";
  if (!isOneOf(Effort, draft.effort)) errors.effort = "Effort is required.";
  if (!isOneOf(Duration, draft.duration)) errors.duration = "Duration is required.";
  if (!isValidMinutes(draft.prepTimeMinutes)) errors.prepTimeMinutes = "Prep time is required.";
  if (!isValidMinutes(draft.cookTimeMinutes)) errors.cookTimeMinutes = "Cook time is required.";
  return Object.keys(errors).length > 0 ? errors : undefined;
};

const toNewRecipe = (draft: RecipeDraft): NewRecipe => {
  const ingredients = draft.ingredients
    .map((ingredient) => ({ ...ingredient, name: ingredient.name.trim() }))
    .filter((ingredient) => ingredient.name);
  return {
    name: draft.name.trim(),
    instructions: draft.instructions.trim(),
    requiredIngredients: ingredients.filter((i) => !i.staple).map((i) => i.name),
    stapleIngredients: ingredients.filter((i) => i.staple).map((i) => i.name),
    prepTimeMinutes: draft.prepTimeMinutes as number,
    cookTimeMinutes: draft.cookTimeMinutes as number,
    effort: draft.effort as Effort,
    duration: draft.duration as Duration,
    type: draft.type as RecipeType,
  };
};

/** Maps the backend's `fields` (400/409 responses) onto the form's required fields. */
const fieldErrorsFrom = (error: ApiError): CreateRecipeState["errors"] => {
  const fields = (error.body as { fields?: Record<string, string> } | undefined)?.fields;
  if (!fields) return undefined;
  const errors = Object.fromEntries(
    REQUIRED_FIELDS.filter((field) => fields[field]).map((field) => [field, fields[field]]),
  );
  return Object.keys(errors).length > 0 ? errors : undefined;
};

export async function createRecipe(
  _prev: CreateRecipeState,
  draft: RecipeDraft,
): Promise<CreateRecipeState> {
  const errors = validateDraft(draft);
  if (errors) return { errors };

  let id: string;
  try {
    ({ id } = await postRecipe(toNewRecipe(draft)));
  } catch (error) {
    const fieldErrors = error instanceof ApiError ? fieldErrorsFrom(error) : undefined;
    if (fieldErrors) return { errors: fieldErrors };
    console.error("Error creating recipe:", error);
    return { message: "Couldn't save the recipe" };
  }

  // redirect() throws, so it stays outside the try.
  revalidatePath("/catalog");
  redirect(`/catalog/${encodeURIComponent(id)}`);
}
