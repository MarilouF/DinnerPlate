export interface Recipe {
  id?: number;
  name: string;
  description: string;
  category_id: number;
  instructions: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface Ingredient {
  id: number;
  quantity: string;
  unit: string;
  name: string;
}

export interface RecipeFormProps {
  onSubmit?: (recipe: Recipe) => Promise<any>;
  existingRecipe?: Recipe | null;
}

export interface RecipeListProps {
  recipes: Recipe[];
  onEdit: (recipe: Recipe) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export interface RecipeDetailProps {
  recipe: Recipe;
  ingredients: Ingredient[];
  onEdit: (id: number) => Promise<void>;
}
