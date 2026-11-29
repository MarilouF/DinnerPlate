import { Suspense } from "react";
import { NewRecipeButton } from "../components/NewRecipeButton";
import { RecipeCatalog } from "../components/RecipeCatalog/RecipeCatalog";
import { RecipeCatalogSkeleton } from "../components/RecipeCatalog/RecipeCatalogSkeleton";

export default function CatalogPage() {
  return (
    <div className="py-4 px-2 flex flex-col gap-2">
      <div className="flex items-center justify-between pb-4 border-b">
        <h1 className="text-xl">My Recipes</h1>
        <NewRecipeButton />
      </div>
      <Suspense fallback={<RecipeCatalogSkeleton />}>
        <RecipeCatalog />
      </Suspense>
    </div>
  );
}
