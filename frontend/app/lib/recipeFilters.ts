import { Duration, Effort, RecipeType } from "../types/recipe";

/**
 * Catalog filters. Each category maps to a repeatable URL / API param
 * (`?duration=Quick&duration=Slow Cooker&effort=Easy`). Values within a category
 * are OR'ed and categories are AND'ed; the backend applies them (see recipe_search.py).
 */
export type RecipeFilters = {
  effort: Effort[];
  duration: Duration[];
  type: RecipeType[];
};

export type FilterKey = keyof RecipeFilters;
type FilterValue<K extends FilterKey> = RecipeFilters[K][number];

/** Every filter category, in display order. The full filter panel can render straight from this. */
export const FILTER_CATEGORIES = [
  { key: "duration", label: "Duration", options: Object.values(Duration) },
  { key: "effort", label: "Effort", options: Object.values(Effort) },
  { key: "type", label: "Type", options: Object.values(RecipeType) },
] as const satisfies readonly {
  key: FilterKey;
  label: string;
  options: readonly string[];
}[];

export type QuickFilter = { [K in FilterKey]: { key: K; value: FilterValue<K>; label: string } }[FilterKey];

/** Shortcut pills shown under the search bar. */
export const QUICK_FILTERS: QuickFilter[] = [
  { key: "duration", value: Duration.quick, label: "Quick" },
  { key: "effort", value: Effort.easy, label: "Easy" },
  { key: "duration", value: Duration.slowCooker, label: "Slow Cooker" },
];

export const EMPTY_FILTERS: RecipeFilters = { effort: [], duration: [], type: [] };

type SearchParamsLike =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

const getAll = (params: SearchParamsLike, key: string): string[] => {
  if (params instanceof URLSearchParams) return params.getAll(key);
  const value = params[key];
  return value === undefined ? [] : Array.isArray(value) ? value : [value];
};

/** Reads the filters from URL search params, dropping unknown values. */
export const parseFilters = (params: SearchParamsLike): RecipeFilters => {
  const filters: Record<FilterKey, string[]> = { effort: [], duration: [], type: [] };
  for (const { key, options } of FILTER_CATEGORIES) {
    const allowed: readonly string[] = options;
    filters[key] = [...new Set(getAll(params, key).filter((value) => allowed.includes(value)))];
  }
  return filters as RecipeFilters;
};

export const hasActiveFilters = (filters: RecipeFilters) =>
  FILTER_CATEGORIES.some(({ key }) => filters[key].length > 0);

/** Replaces the filter params in `params` with `filters` (one repeated param per value). */
export const writeFilters = (params: URLSearchParams, filters: RecipeFilters) => {
  for (const { key } of FILTER_CATEGORIES) {
    params.delete(key);
    for (const value of filters[key]) params.append(key, value);
  }
};

export const isFilterActive = (filters: RecipeFilters, { key, value }: QuickFilter) =>
  (filters[key] as string[]).includes(value);

/** Adds or removes one value; returns a new filters object. */
export const toggleFilterValue = (filters: RecipeFilters, filter: QuickFilter): RecipeFilters => {
  const current = filters[filter.key] as string[];
  const next = current.includes(filter.value)
    ? current.filter((value) => value !== filter.value)
    : [...current, filter.value];
  return { ...filters, [filter.key]: next };
};
