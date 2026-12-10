import { Suspense } from "react";
import Image from "next/image";
import { NewRecipeButton } from "../components/NewRecipeButton";
import { SavedLink } from "../components/SavedLink";
import { SurpriseMeButton } from "../components/SurpriseMe/SurpriseMeButton";
import { RecipeCatalog } from "../components/RecipeCatalog/RecipeCatalog";
import { RecipeCatalogSkeleton } from "../components/RecipeCatalog/RecipeCatalogSkeleton";
import {
  RecipeFilterPills,
  RecipeFilterPillsFallback,
} from "../components/RecipeCatalog/RecipeFilterPills";
import { RecipeSearch } from "../components/RecipeCatalog/RecipeSearch";
import { FilterSheet } from "../components/RecipeCatalog/filters/FilterSheet";
import { FilterSheetTriggerFallback } from "../components/RecipeCatalog/filters/FilterSheetTrigger";
import { RecipeSearchInput } from "../components/RecipeCatalog/RecipeSearchInput";

export default function CatalogPage(props: PageProps<"/catalog">) {
  return (
    <div className="py-4 px-2 flex flex-col gap-4">
      <header className="flex flex-col gap-4">
        <div className="flex items-center gap-3 pb-4 border-b">
          <Image
            src="/dinner-plate-logo.png"
            alt="DinnerPlate logo"
            width={512}
            height={371}
            className="h-10 w-auto"
            priority
          />
          <span className="text-2xl font-semibold tracking-tight">
            DinnerPlate
          </span>
        </div>
        <div className="flex flex-col gap-2 pb-4 border-b">
          <Suspense
            fallback={
              <>
                <div className="flex items-center gap-2">
                  <RecipeSearchInput disabled />
                  <FilterSheetTriggerFallback />
                </div>
                <RecipeFilterPillsFallback />
              </>
            }
          >
            <div className="flex items-center gap-2">
              <RecipeSearch />
              <FilterSheet />
            </div>
            <RecipeFilterPills />
          </Suspense>
        </div>
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex flex-col">
            <h1 className="text-xl">My Recipes</h1>
            <SurpriseMeButton />
          </div>
          <div className="flex items-center gap-1">
            <SavedLink />
            <NewRecipeButton />
          </div>
        </div>
      </header>
      <section className="flex flex-col gap-2">
        <Suspense fallback={<RecipeCatalogSkeleton />}>
          <RecipeCatalog searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
