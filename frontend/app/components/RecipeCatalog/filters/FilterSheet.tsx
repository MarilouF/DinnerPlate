"use client";

import { useState } from "react";
import { Drawer } from "@base-ui/react/drawer";
import {
  EMPTY_FILTERS,
  filtersEqual,
  hasActiveFilters,
  parseFilters,
  writeFilters,
  type RecipeFilters,
} from "../../../lib/recipeFilters";
import { useCatalogParams } from "../useCatalogParams";
import { FilterSheetContent } from "./FilterSheetContent";
import { FilterSheetTriggerIcon, filterTriggerClassName } from "./FilterSheetTrigger";

/**
 * Funnel button + bottom sheet with every filter. Checkboxes edit a draft;
 * nothing applies until "Show recipes" (or "Clear all filters", which applies at once).
 */
export const FilterSheet = () => {
  const { searchParams, updateParams } = useCatalogParams();
  const applied = parseFilters(searchParams);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<RecipeFilters>(applied);

  const handleOpenChange = (nextOpen: boolean) => {
    // Start every visit from what's applied, never from abandoned changes.
    if (nextOpen) setDraft(applied);
    setOpen(nextOpen);
  };

  const apply = (filters: RecipeFilters) => {
    updateParams((params) => writeFilters(params, filters));
    setOpen(false);
  };

  const hasApplied = hasActiveFilters(applied);

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange}>
      <Drawer.Trigger aria-label="Filters" className={filterTriggerClassName}>
        <FilterSheetTriggerIcon active={hasApplied} />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 min-h-dvh bg-black opacity-[calc(0.3*(1-var(--drawer-swipe-progress)))] transition-opacity duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:duration-0 data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] supports-[-webkit-touch-callout:none]:absolute" />
        <Drawer.Viewport className="fixed inset-0 flex items-end justify-center">
          <Drawer.Popup className="flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-3xl bg-background p-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] text-foreground shadow-[0_-12px_12px_rgba(0,0,0,0.25)] outline-none [transform:translateY(var(--drawer-swipe-movement-y))] transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:select-none data-starting-style:[transform:translateY(100%)] data-ending-style:[transform:translateY(100%)] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)]">
            <FilterSheetContent
              draft={draft}
              onDraftChange={setDraft}
              hasApplied={hasApplied}
              isDirty={!filtersEqual(draft, applied)}
              onApply={() => apply(draft)}
              onClear={() => apply(EMPTY_FILTERS)}
            />
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
