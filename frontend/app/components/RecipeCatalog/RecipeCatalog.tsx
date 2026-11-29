import { fetchRecipes } from "../../lib/recipesApi";
import { RecipeCard } from "../RecipeCard";
import { RecipeCatalogGrid } from "./RecipeCatalogGrid";
import { getSearchQuery } from "./searchQuery";

type RecipeCatalogProps = {
  searchParams: PageProps<"/catalog">["searchParams"];
};

export const RecipeCatalog = async ({ searchParams }: RecipeCatalogProps) => {
  // Reading searchParams makes this render per request (never at build time).
  const query = getSearchQuery(await searchParams);
  // Errors bubble up to app/error.tsx.
  const recipes = await fetchRecipes(query);

  return (
    <>
      <p className="text-xs">
        {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
      </p>
      {query && recipes.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          No recipes match “{query}”.
        </p>
      ) : (
        <RecipeCatalogGrid>
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </RecipeCatalogGrid>
      )}
    </>
  );
};
