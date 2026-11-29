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

type FilterCategory<K extends FilterKey> = {
  key: K;
  label: string;
  options: FilterValue<K>[];
};
type AnyFilterCategory = { [K in FilterKey]: FilterCategory<K> }[FilterKey];

/**
 * Every filter category, in display order. The full filter sheet renders straight from this;
 * option values double as their labels.
 */
export const FILTER_CATEGORIES: AnyFilterCategory[] = [
  { key: "effort", label: "Effort", options: Object.values(Effort) },
  { key: "duration", label: "Duration", options: Object.values(Duration) },
  { key: "type", label: "Recipe Type", options: Object.values(RecipeType) },
];

/** One toggleable filter value; the value is also its label. */
export type FilterPillItem = {
  [K in FilterKey]: { key: K; value: FilterValue<K> };
}[FilterKey];

/** Shortcut pills shown under the search bar. */
export const QUICK_FILTERS: FilterPillItem[] = [
  { key: "type", value: RecipeType.mainMeal },
  { key: "effort", value: Effort.easy },
  { key: "duration", value: Duration.quick },
  { key: "duration", value: Duration.slowCooker },
];

const isSameFilter = (a: FilterPillItem, b: FilterPillItem) =>
  a.key === b.key && a.value === b.value;

/**
 * Pills under the search bar: the quick presets, then every other applied filter
 * (from the full sheet) so it's visible and removable in one tap.
 */
export const getFilterPills = (filters: RecipeFilters): FilterPillItem[] => {
  const applied = FILTER_CATEGORIES.flatMap(({ key, options }) =>
    options
      .filter((value) => (filters[key] as string[]).includes(value))
      .map((value) => ({ key, value }) as FilterPillItem),
  );
  const extras = applied.filter(
    (item) => !QUICK_FILTERS.some((preset) => isSameFilter(preset, item)),
  );
  return [...QUICK_FILTERS, ...extras];
};

export const EMPTY_FILTERS: RecipeFilters = {
  effort: [],
  duration: [],
  type: [],
};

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
  const filters: Record<FilterKey, string[]> = {
    effort: [],
    duration: [],
    type: [],
  };
  for (const { key, options } of FILTER_CATEGORIES) {
    const allowed: string[] = options;
    filters[key] = [
      ...new Set(
        getAll(params, key).filter((value) => allowed.includes(value)),
      ),
    ];
  }
  return filters as RecipeFilters;
};

export const hasActiveFilters = (filters: RecipeFilters) =>
  FILTER_CATEGORIES.some(({ key }) => filters[key].length > 0);

/** Replaces the filter params in `params` with `filters` (one repeated param per value). */
export const writeFilters = (
  params: URLSearchParams,
  filters: RecipeFilters,
) => {
  for (const { key } of FILTER_CATEGORIES) {
    params.delete(key);
    for (const value of filters[key]) params.append(key, value);
  }
};

export const isFilterActive = <K extends FilterKey>(
  filters: RecipeFilters,
  key: K,
  value: FilterValue<K>,
) => (filters[key] as string[]).includes(value);

/** Adds or removes one value; returns a new filters object. */
export const toggleFilterValue = <K extends FilterKey>(
  filters: RecipeFilters,
  key: K,
  value: FilterValue<K>,
): RecipeFilters => {
  const current = filters[key] as string[];
  const next = current.includes(value)
    ? current.filter((existing) => existing !== value)
    : [...current, value];
  return { ...filters, [key]: next };
};

/** Same selection in every category, ignoring order. */
export const filtersEqual = (a: RecipeFilters, b: RecipeFilters) =>
  FILTER_CATEGORIES.every(({ key }) => {
    const left = a[key] as string[];
    const right = b[key] as string[];
    return (
      left.length === right.length &&
      left.every((value) => right.includes(value))
    );
  });
