import { RecipeCard } from "../components/RecipeCard";
import { NewRecipeButton } from "../components/NewRecipeButton";
import { fetchRecipes } from "../lib/fetchRecipes";

async function RecipeApp() {
  const recipes = await fetchRecipes();

  return (
    <div className="py-4 px-2 flex flex-col gap-2">
      <div className="flex items-center justify-between pb-4 border-b">
        <h1 className="text-xl">My Recipes</h1>
        <NewRecipeButton />
      </div>
      <p>{recipes.length} recipes</p>
      <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}

export default RecipeApp;
