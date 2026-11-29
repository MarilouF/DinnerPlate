export type Recipe = {
  id?: number;
  name: string;
  description: string;
  category_id: number;
  instructions: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
}

export type Category = {
  id: number;
  name: string;
}

export type Ingredient = {
  id: number;
  quantity: string;
  unit: string;
  name: string;
}

export type RecipeFormProps = {
  onSubmit?: (recipe: Recipe) => Promise<any>;
  existingRecipe?: Recipe | null;
}

export type RecipeListProps = {
  recipes: Recipe[];
  onEdit: (recipe: Recipe) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export type RecipeDetailProps = {
  recipe: Recipe;
  ingredients: Ingredient[];
  onEdit: (id: number) => Promise<void>;
}
