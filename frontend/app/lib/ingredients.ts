/** "  Crème Fraîche " -> "creme fraiche". Mirrors the backend's normalize_ingredient. */
export const normalizeIngredient = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "");

/** A structured ingredient as the API stores it: {name, quantity, unit}. */
export type IngredientLike = {
  name: string;
  quantity: number | null;
  unit?: string | null;
};

/**
 * "1.5" stays "1.5", 2 becomes "2": shortest plain representation. Sums of
 * floats are rounded to 3 decimals to avoid "2.5000000000000004".
 * Mirrors the backend's format_quantity.
 */
export const formatQuantity = (quantity: number): string => {
  const rounded = Math.round(quantity * 1000) / 1000;
  return String(rounded);
};

/**
 * Display text for an ingredient: "1.5 cup sugar", "2 eggs", "crème fraîche" —
 * quantity, then unit (when present), then name. Mirrors the backend's
 * format_ingredient so the details page, Keep items and clipboard agree.
 */
export const formatIngredient = (ingredient: IngredientLike): string => {
  const name = ingredient.name.trim();
  const { quantity } = ingredient;
  const unit = (ingredient.unit ?? "").trim();
  const parts: string[] = [];
  if (quantity !== null && quantity !== undefined) {
    parts.push(formatQuantity(quantity));
    if (unit) parts.push(unit);
  }
  parts.push(name);
  return parts.join(" ");
};

/**
 * Comma/dot-tolerant parse of a typed quantity: "1,5" and "1.5" -> 1.5.
 * Returns null for empty or non-positive input.
 */
export const parseQuantityText = (text: string): number | null => {
  const trimmed = text.trim().replace(",", ".");
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value > 0 ? value : null;
};