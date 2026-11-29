export const SEARCH_PARAM = "q";

/** The trimmed `q` search param, or undefined when absent or blank. */
export const getSearchQuery = (
  searchParams: Record<string, string | string[] | undefined>,
): string | undefined => {
  const value = searchParams[SEARCH_PARAM];
  const query = (Array.isArray(value) ? value[0] : value)?.trim();
  return query || undefined;
};
