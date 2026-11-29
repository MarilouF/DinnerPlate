/** "  Crème Fraîche " -> "creme fraiche". Mirrors the backend's normalize_ingredient. */
export const normalizeIngredient = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "");
