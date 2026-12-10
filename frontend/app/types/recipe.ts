export const Effort = {
  easy: "Easy",
  involved: "Involved",
  demanding: "Demanding",
} as const;

export type Effort = (typeof Effort)[keyof typeof Effort];

export const Duration = {
  quick: "Quick",
  timely: "Timely",
  slowCooker: "Slow Cooker",
} as const;

export type Duration = (typeof Duration)[keyof typeof Duration];

export const RecipeType = {
  mainMeal: "Main Meal",
  sideDish: "Side Dish",
  dessert: "Dessert",
} as const;

export type RecipeType = (typeof RecipeType)[keyof typeof RecipeType];

/**
 * A structured ingredient: a name plus an optional quantity and unit.
 * The unit is free text (trimmed + lowercased by the backend); `quantity` is
 * null for bare-name ingredients like "crème fraîche".
 */
export type RecipeIngredient = {
  name: string;
  quantity: number | null;
  unit: string;
};

export type Recipe = {
  id: string;
  name: string;
  instructions: string;
  stapleIngredients: RecipeIngredient[];
  requiredIngredients: RecipeIngredient[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  effort: Effort;
  duration: Duration;
  type: RecipeType;
  /** Uploaded photo; null shows the blob illustration instead. */
  imageId: string | null;
  /** Bookmarked via "Add ingredients"; the Saved Recipes page lists saved recipes. */
  saved: boolean;
  /** When the recipe was saved (ISO string); null when unsaved. */
  savedAt: string | null;
};

export type Category = {
  id: number;
  name: string;
};

/** Form state of an ingredient: quantity stays raw text while typing (comma/dot tolerant). */
export type DraftIngredient = {
  name: string;
  quantity: string;
  unit: string;
  staple: boolean;
};

export type RecipeDraft = {
  name: string;
  type: RecipeType | "";
  effort: Effort | "";
  duration: Duration | "";
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  ingredients: DraftIngredient[];
  instructions: string;
  /** The saved image to keep (editing), or null. */
  imageId: string | null;
  /** A newly picked image, uploaded on save; replaces `imageId`. */
  imageFile: File | null;
};

export type RequiredRecipeField =
  | "name"
  | "type"
  | "effort"
  | "duration"
  | "prepTimeMinutes"
  | "cookTimeMinutes";

/**
 * Body of POST/PUT /api/recipes: the backend generates the id from the name and
 * owns the saved state, so neither is part of the payload.
 */
export type NewRecipe = Omit<Recipe, "id" | "saved" | "savedAt">;

export type CreateRecipeState = {
  errors?: Partial<Record<RequiredRecipeField, string>>;
  /** Non-field failure (e.g. backend unreachable), shown as a toast. */
  message?: string;
};

export type AddToKeepState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** True when marking the recipe saved failed; no clipboard fallback in that case. */
  saveFailed?: boolean;
};

export type SavedActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export type DeleteRecipeState = {
  status: "idle" | "error";
  message?: string;
};
