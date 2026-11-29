"use client";

import {
  EMPTY_FILTERS,
  getFilterPills,
  isFilterActive,
  parseFilters,
  toggleFilterValue,
  writeFilters,
  type FilterPillItem,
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
  onToggle?: (item: FilterPillItem) => void;
  disabled?: boolean;
}) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
    {getFilterPills(filters).map((item) => (
      <FilterPill
        key={`${item.key}:${item.value}`}
        selected={isFilterActive(filters, item.key, item.value)}
        disabled={disabled}
        onClick={() => onToggle?.(item)}
      >
        {item.value}
      </FilterPill>
    ))}
  </div>
);

/**
 * Quick presets plus every other applied filter, each removable in one tap.
 * The selection lives in the URL alongside the search query.
 */
export const RecipeFilterPills = () => {
  const { searchParams, updateParams } = useCatalogParams();
  const filters = parseFilters(searchParams);

  return (
    <FilterPillRow
      filters={filters}
      onToggle={(item) =>
        updateParams((params) =>
          writeFilters(params, toggleFilterValue(parseFilters(params), item.key, item.value)),
        )
      }
    />
  );
};

/** The presets, unselected and inert, while the URL params load. */
export const RecipeFilterPillsFallback = () => <FilterPillRow filters={EMPTY_FILTERS} disabled />;
