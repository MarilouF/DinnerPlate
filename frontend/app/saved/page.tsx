import { Suspense } from "react";
import Link from "next/link";
import { BookmarkX } from "lucide-react";
import { RecipeCard } from "../components/RecipeCard";
import { RecipeCatalogGrid } from "../components/RecipeCatalog/RecipeCatalogGrid";
import { RecipeCatalogSkeleton } from "../components/RecipeCatalog/RecipeCatalogSkeleton";
import { RecipeBackLink } from "../components/RecipeDetails/RecipeBackLink";
import { ClearAllButton } from "../components/Saved/ClearAllButton";
import { UnsaveSavedButton } from "../components/Saved/UnsaveSavedButton";
import { fetchSavedRecipes } from "../lib/savedApi";

export default function SavedPage() {
  return (
    <div className="py-4 px-2 flex flex-col gap-4">
      <header className="flex items-center justify-between gap-2 pb-4 border-b">
        <div className="flex items-center gap-2">
          <RecipeBackLink />
          <h1 className="text-xl">Saved Recipes</h1>
        </div>
        <ClearAllButton />
      </header>
      <section className="flex flex-col gap-2">
        <Suspense fallback={<RecipeCatalogSkeleton />}>
          <SavedRecipes />
        </Suspense>
      </section>
    </div>
  );
}

/** Lists the saved recipes, least recently saved first; errors bubble up to app/error.tsx. */
const SavedRecipes = async () => {
  const recipes = await fetchSavedRecipes();

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-center">
        <BookmarkX className="size-10 text-muted-foreground" />
        <p className="text-muted-foreground">No saved recipes yet.</p>
        <p className="text-sm text-muted-foreground">
          Use “Add ingredients” on a recipe to save it here.{" "}
          <Link href="/catalog" className="underline">
            Browse the catalog
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="text-xs">
        {recipes.length} saved {recipes.length === 1 ? "recipe" : "recipes"}
      </p>
      <RecipeCatalogGrid>
        {recipes.map((recipe) => (
          <div key={recipe.id} className="relative">
            <RecipeCard recipe={recipe} />
            <div className="absolute top-2 right-2 z-10">
              <UnsaveSavedButton recipeId={recipe.id} recipeName={recipe.name} />
            </div>
          </div>
        ))}
      </RecipeCatalogGrid>
    </>
  );
};