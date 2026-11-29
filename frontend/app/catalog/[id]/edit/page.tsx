import { Suspense } from "react";
import { EditRecipe } from "../../../components/RecipeForm/EditRecipe";
import { RecipeFormSkeleton } from "../../../components/RecipeForm/RecipeFormSkeleton";

export default function EditRecipePage(props: PageProps<"/catalog/[id]/edit">) {
  return (
    <Suspense fallback={<RecipeFormSkeleton />}>
      <EditRecipe params={props.params} />
    </Suspense>
  );
}
