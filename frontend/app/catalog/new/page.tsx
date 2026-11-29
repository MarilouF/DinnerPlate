import { Suspense } from "react";
import { NewRecipe } from "../../components/RecipeForm/NewRecipe";
import { RecipeFormSkeleton } from "../../components/RecipeForm/RecipeFormSkeleton";

export default function NewRecipePage() {
  return (
    <Suspense fallback={<RecipeFormSkeleton />}>
      <NewRecipe />
    </Suspense>
  );
}
