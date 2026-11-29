import { connection } from "next/server";
import { fetchRecipes } from "../../lib/fetchRecipes";
import { RecipeCard } from "../RecipeCard";
import { RecipeCatalogGrid } from "./RecipeCatalogGrid";

export const RecipeCatalog = async () => {
  // Fetch per request, never at build time (the backend isn't reachable then).
  await connection();
  // Errors bubble up to app/error.tsx.
  const recipes = await fetchRecipes();

  return (
    <>
      <p>{recipes.length} recipes</p>
      <RecipeCatalogGrid>
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </RecipeCatalogGrid>
    </>
  );
};
