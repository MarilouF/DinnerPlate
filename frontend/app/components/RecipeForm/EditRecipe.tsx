import { updateRecipe } from "../../catalog/[id]/actions";
import { recipeToDraft, recipeVersion } from "../../lib/recipeDraft";
import { fetchRecipe } from "../../lib/recipesApi";
import { RecipeForm } from "./RecipeForm";

type EditRecipeProps = {
  params: PageProps<"/catalog/[id]/edit">["params"];
};

export const EditRecipe = async ({ params }: EditRecipeProps) => {
  // Route params arrive percent-encoded (ids can contain spaces, e.g. "Chocolate Cookies").
  const id = decodeURIComponent((await params).id);
  const recipe = await fetchRecipe(id);

  return (
    <RecipeForm
      key={recipeVersion(recipe)}
      initialDraft={recipeToDraft(recipe)}
      action={updateRecipe.bind(null, recipe.id)}
      backHref={`/catalog/${encodeURIComponent(recipe.id)}`}
    />
  );
};
