import { Suspense } from "react";
import { RecipeDetails } from "../../components/RecipeDetails/RecipeDetails";
import { RecipeDetailsSkeleton } from "../../components/RecipeDetails/RecipeDetailsSkeleton";

export default function RecipeDetailsPage(props: PageProps<"/catalog/[id]">) {
  return (
    <Suspense fallback={<RecipeDetailsSkeleton />}>
      <RecipeDetails params={props.params} />
    </Suspense>
  );
}
