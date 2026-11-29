import { Drawer } from "@base-ui/react/drawer";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FILTER_CATEGORIES,
  isFilterActive,
  toggleFilterValue,
  type RecipeFilters,
} from "../../../lib/recipeFilters";
import { FilterGroup } from "./FilterGroup";
import { FilterOption } from "./FilterOption";

type FilterSheetContentProps = {
  draft: RecipeFilters;
  onDraftChange: (draft: RecipeFilters) => void;
  /** Filters are applied right now: offer "Clear all". */
  hasApplied: boolean;
  /** The draft differs from what's applied: offer "Show recipes". */
  isDirty: boolean;
  onApply: () => void;
  onClear: () => void;
};

export const FilterSheetContent = ({
  draft,
  onDraftChange,
  hasApplied,
  isDirty,
  onApply,
  onClear,
}: FilterSheetContentProps) => {
  return (
    <Drawer.Content className="flex min-h-0 flex-col gap-4">
      <div className="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-foreground/20" aria-hidden />
      <div className="flex min-h-8 items-center justify-between gap-2 px-1">
        <Drawer.Title className="font-bold">Filters</Drawer.Title>
        {hasApplied && (
          <Button variant="ghost" size="sm" className="rounded-full" onClick={onClear}>
            Clear all filters
            <X />
          </Button>
        )}
      </div>
      <div className="-mx-1 flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain px-1">
        {FILTER_CATEGORIES.map((category) => (
          <FilterGroup key={category.key} label={category.label}>
            {category.options.map((value) => (
              <FilterOption
                key={value}
                label={value}
                checked={isFilterActive(draft, category.key, value)}
                onCheckedChange={() =>
                  onDraftChange(toggleFilterValue(draft, category.key, value))
                }
              />
            ))}
          </FilterGroup>
        ))}
      </div>
      {isDirty && (
        <Button
          size="lg"
          className="w-full shrink-0 text-base animate-in fade-in slide-in-from-bottom-2"
          onClick={onApply}
        >
          Show recipes
          <Check />
        </Button>
      )}
    </Drawer.Content>
  );
};
