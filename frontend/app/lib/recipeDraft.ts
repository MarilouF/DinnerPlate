import { ApiError } from "./apiFetch";
import { deleteImage, uploadImage } from "./recipesApi";
import { parseQuantityText } from "./ingredients";
import {
  Duration,
  Effort,
  RecipeType,
  type CreateRecipeState,
  type DraftIngredient,
  type NewRecipe,
  type Recipe,
  type RecipeDraft,
  type RequiredRecipeField,
} from "../types/recipe";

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
export const validateDraft = (draft: RecipeDraft): CreateRecipeState["errors"] => {
  const errors: NonNullable<CreateRecipeState["errors"]> = {};
  if (!draft.name.trim()) errors.name = "Title is required.";
  if (!isOneOf(RecipeType, draft.type)) errors.type = "Type is required.";
  if (!isOneOf(Effort, draft.effort)) errors.effort = "Effort is required.";
  if (!isOneOf(Duration, draft.duration)) errors.duration = "Duration is required.";
  if (!isValidMinutes(draft.prepTimeMinutes)) errors.prepTimeMinutes = "Prep time is required.";
  if (!isValidMinutes(draft.cookTimeMinutes)) errors.cookTimeMinutes = "Cook time is required.";
  return Object.keys(errors).length > 0 ? errors : undefined;
};

/**
 * Quantity validity per the ingredient spec: a non-empty quantity must be a
 * positive number, and a unit is only allowed with a quantity.
 */
export const ingredientError = (
  ingredient: DraftIngredient,
): string | undefined => {
  const quantityText = ingredient.quantity.trim();
  if (quantityText && parseQuantityText(quantityText) === null) {
    return "Ingredient quantities must be a positive number.";
  }
  if (!quantityText && ingredient.unit.trim()) {
    return "An ingredient unit needs a quantity.";
  }
  return undefined;
};

/** First invalid ingredient's error, or undefined when all drafts are valid. */
export const ingredientErrors = (
  draft: RecipeDraft,
): string | undefined => {
  for (const ingredient of draft.ingredients) {
    const error = ingredientError(ingredient);
    if (error) return error;
  }
  return undefined;
};

/** Draft ingredient -> API object shape ({name, quantity, unit}). */
const toApiIngredient = (ingredient: DraftIngredient) => {
  const quantityText = ingredient.quantity.trim();
  const quantity = quantityText ? parseQuantityText(quantityText) : null;
  return {
    name: ingredient.name.trim(),
    quantity,
    unit: quantity === null ? "" : ingredient.unit.trim(),
  };
};

export const toNewRecipe = (draft: RecipeDraft): NewRecipe => {
  const named = draft.ingredients.filter((ingredient) => ingredient.name.trim());
  return {
    name: draft.name.trim(),
    instructions: draft.instructions.trim(),
    requiredIngredients: named.filter((i) => !i.staple).map(toApiIngredient),
    stapleIngredients: named.filter((i) => i.staple).map(toApiIngredient),
    prepTimeMinutes: draft.prepTimeMinutes as number,
    cookTimeMinutes: draft.cookTimeMinutes as number,
    effort: draft.effort as Effort,
    duration: draft.duration as Duration,
    type: draft.type as RecipeType,
    imageId: draft.imageId,
  };
};

/** API object shape -> draft ingredient (quantity back to raw text for editing). */
const fromApiIngredient = (
  ingredient: Recipe["requiredIngredients"][number],
  staple: boolean,
): DraftIngredient => ({
  name: ingredient.name,
  quantity: ingredient.quantity === null || ingredient.quantity === undefined ? "" : String(ingredient.quantity),
  unit: ingredient.unit ?? "",
  staple,
});

/** Prefills the form from a saved recipe: required ingredients first, then staples. */
export const recipeToDraft = (recipe: Recipe): RecipeDraft => ({
  name: recipe.name,
  type: recipe.type,
  effort: recipe.effort,
  duration: recipe.duration,
  prepTimeMinutes: recipe.prepTimeMinutes,
  cookTimeMinutes: recipe.cookTimeMinutes,
  ingredients: [
    ...recipe.requiredIngredients.map((ingredient) => fromApiIngredient(ingredient, false)),
    ...recipe.stapleIngredients.map((ingredient) => fromApiIngredient(ingredient, true)),
  ],
  instructions: recipe.instructions,
  imageId: recipe.imageId,
  imageFile: null,
});

/**
 * Changes whenever the saved recipe changes. Used as the edit form's key so a
 * kept-alive form (Next preserves visited pages) remounts with fresh data.
 */
export const recipeVersion = (recipe: Recipe) => JSON.stringify(recipe);

/** Maps the backend's `fields` (400/409 responses) onto the form's required fields. */
const fieldErrorsFrom = (error: unknown): CreateRecipeState["errors"] => {
  if (!(error instanceof ApiError)) return undefined;
  const fields = (error.body as { fields?: Record<string, string> } | undefined)?.fields;
  if (!fields) return undefined;
  const errors = Object.fromEntries(
    REQUIRED_FIELDS.filter((field) => fields[field]).map((field) => [field, fields[field]]),
  );
  return Object.keys(errors).length > 0 ? errors : undefined;
};

/**
 * Validates the draft and saves it. Resolves to the saved recipe's id, or to the
 * form state to show (field errors, or a message for anything else).
 */
export const saveRecipe = async (
  draft: RecipeDraft,
  save: (recipe: NewRecipe) => Promise<Recipe>,
): Promise<{ id: string } | CreateRecipeState> => {
  const errors = validateDraft(draft);
  if (errors) return { errors };
  const ingredientProblem = ingredientErrors(draft);
  if (ingredientProblem) return { message: ingredientProblem };

  // Upload a newly picked image only now, so abandoned forms leave no stray files.
  let uploadedImageId: string | null = null;
  if (draft.imageFile) {
    try {
      uploadedImageId = await uploadImage(draft.imageFile);
    } catch (error) {
      console.error("Error uploading image:", error);
      return { message: "Couldn't upload the image" };
    }
  }

  try {
    const recipe = toNewRecipe(draft);
    const { id } = await save(
      uploadedImageId ? { ...recipe, imageId: uploadedImageId } : recipe,
    );
    return { id };
  } catch (error) {
    // The recipe wasn't saved: don't leave its new image behind.
    if (uploadedImageId) await deleteImage(uploadedImageId).catch(() => {});
    const fieldErrors = fieldErrorsFrom(error);
    if (fieldErrors) return { errors: fieldErrors };
    console.error("Error saving recipe:", error);
    return { message: "Couldn't save the recipe" };
  }
};
