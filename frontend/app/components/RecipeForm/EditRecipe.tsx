import { updateRecipe } from "../../catalog/[id]/actions";
import { recipeToDraft, recipeVersion } from "../../lib/recipeDraft";
import { fetchKnownStaples, fetchRecipe } from "../../lib/recipesApi";
import { RecipeForm } from "./RecipeForm";

type EditRecipeProps = {
  params: PageProps<"/catalog/[id]/edit">["params"];
};

export const EditRecipe = async ({ params }: EditRecipeProps) => {
  // Route params arrive percent-encoded (ids can contain spaces, e.g. "Chocolate Cookies").
  const id = decodeURIComponent((await params).id);
  // Staple memory is a nicety: if it can't load, the form still works.
  const [recipe, knownStaples] = await Promise.all([
    fetchRecipe(id),
    fetchKnownStaples().catch(() => []),
  ]);

  return (
    <RecipeForm
      key={recipeVersion(recipe)}
      initialDraft={recipeToDraft(recipe)}
      action={updateRecipe.bind(null, recipe.id)}
      backHref={`/catalog/${encodeURIComponent(recipe.id)}`}
      knownStaples={knownStaples}
    />
  );
};
