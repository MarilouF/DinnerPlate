import { hasActiveFilters, parseFilters } from "../../lib/recipeFilters";
import { fetchRecipes } from "../../lib/recipesApi";
import { RecipeCard } from "../RecipeCard";
import { RecipeCatalogGrid } from "./RecipeCatalogGrid";
import { getSearchQuery } from "./searchQuery";

type RecipeCatalogProps = {
  searchParams: PageProps<"/catalog">["searchParams"];
};

export const RecipeCatalog = async ({ searchParams }: RecipeCatalogProps) => {
  // Reading searchParams makes this render per request (never at build time).
  const params = await searchParams;
  const query = getSearchQuery(params);
  const filters = parseFilters(params);
  // Errors bubble up to app/error.tsx.
  const recipes = await fetchRecipes({ query, filters });
  const isFiltered = Boolean(query) || hasActiveFilters(filters);

  return (
    <>
      <p className="text-xs">
        {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
      </p>
      {isFiltered && recipes.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          {query ? <>No recipes match “{query}”.</> : "No recipes match these filters."}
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
