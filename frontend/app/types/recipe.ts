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

export type Recipe = {
  id: string;
  name: string;
  instructions: string;
  stapleIngredients: string[];
  requiredIngredients: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  effort: Effort;
  duration: Duration;
  type: RecipeType;
};

export type Category = {
  id: number;
  name: string;
};

export type Ingredient = {
  id: number;
  quantity: string;
  unit: string;
  name: string;
};

export type RecipeFormProps = {
  onSubmit?: (recipe: Recipe) => Promise<any>;
  existingRecipe?: Recipe | null;
};

export type RecipeListProps = {
  recipes: Recipe[];
  onEdit: (recipe: Recipe) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export type RecipeDetailProps = {
  recipe: Recipe;
  ingredients: Ingredient[];
  onEdit: (id: string) => Promise<void>;
};

export type DraftIngredient = {
  name: string;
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
};

export type RequiredRecipeField =
  | "name"
  | "type"
  | "effort"
  | "duration"
  | "prepTimeMinutes"
  | "cookTimeMinutes";

export type CreateRecipeState = {
  errors?: Partial<Record<RequiredRecipeField, string>>;
};

export type AddToKeepState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export type DeleteRecipeState = {
  status: "idle" | "error";
  message?: string;
};
