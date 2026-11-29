import { AddIngredientsButton } from "../AddIngredientsButton";
import { fetchRecipe } from "../../lib/recipesApi";
import { RecipeDetailsHeader } from "./RecipeDetailsHeader";
import { RecipeDetailsImage } from "./RecipeDetailsImage";
import { RecipeIngredients } from "./RecipeIngredients";
import { RecipeInstructions } from "./RecipeInstructions";

type RecipeDetailsProps = {
  params: PageProps<"/catalog/[id]">["params"];
};

export const RecipeDetails = async ({ params }: RecipeDetailsProps) => {
  // Route params arrive percent-encoded (ids can contain spaces, e.g. "Chocolate Cookies").
  const id = decodeURIComponent((await params).id);
  const recipe = await fetchRecipe(id);

  return (
    <RecipeDetailsLayout>
      <RecipeDetailsHeader recipeId={recipe.id} name={recipe.name} />
      <RecipeDetailsImage recipe={recipe} />
      {recipe.requiredIngredients.length > 0 && (
        <AddIngredientsButton
          recipeId={recipe.id}
          ingredients={recipe.requiredIngredients}
          size="lg"
        />
      )}
      <RecipeIngredients
        required={recipe.requiredIngredients}
        staples={recipe.stapleIngredients}
      />
      <RecipeInstructions instructions={recipe.instructions} />
    </RecipeDetailsLayout>
  );
};

export const RecipeDetailsLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full max-w-md mx-auto py-4 px-2 flex flex-col gap-2">
      {children}
    </div>
  );
};
