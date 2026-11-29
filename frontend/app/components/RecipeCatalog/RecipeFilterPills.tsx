"use client";

import {
  EMPTY_FILTERS,
  QUICK_FILTERS,
  isFilterActive,
  parseFilters,
  toggleFilterValue,
  writeFilters,
  type RecipeFilters,
} from "../../lib/recipeFilters";
import { FilterPill } from "./FilterPill";
import { useCatalogParams } from "./useCatalogParams";

const FilterPillRow = ({
  filters,
  onToggle,
  disabled,
}: {
  filters: RecipeFilters;
  onToggle?: (index: number) => void;
  disabled?: boolean;
}) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Quick filters">
    {QUICK_FILTERS.map((filter, index) => (
      <FilterPill
        key={`${filter.key}:${filter.value}`}
        selected={isFilterActive(filters, filter)}
        disabled={disabled}
        onClick={() => onToggle?.(index)}
      >
        {filter.label}
      </FilterPill>
    ))}
  </div>
);

/** Quick filter pills; the selection lives in the URL alongside the search query. */
export const RecipeFilterPills = () => {
  const { searchParams, updateParams } = useCatalogParams();
  const filters = parseFilters(searchParams);

  return (
    <FilterPillRow
      filters={filters}
      onToggle={(index) =>
        updateParams((params) =>
          writeFilters(params, toggleFilterValue(parseFilters(params), QUICK_FILTERS[index])),
        )
      }
    />
  );
};

/** Same pills, unselected and inert, while the URL params load. */
export const RecipeFilterPillsFallback = () => <FilterPillRow filters={EMPTY_FILTERS} disabled />;
