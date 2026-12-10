import { useState } from "react";
import { normalizeIngredient, parseQuantityText } from "../../lib/ingredients";
import type { DraftIngredient, RecipeDraft } from "../../types/recipe";

const EMPTY_DRAFT: RecipeDraft = {
  name: "",
  type: "",
  effort: "",
  duration: "",
  prepTimeMinutes: null,
  cookTimeMinutes: null,
  ingredients: [],
  instructions: "",
  imageId: null,
  imageFile: null,
};

const NO_STAPLES: ReadonlySet<string> = new Set();

/**
 * @param knownStaples normalized names of ingredients saved as staples before;
 * newly added ingredients start as staple when they're in it.
 */
export const useRecipeDraft = (
  initialDraft: RecipeDraft = EMPTY_DRAFT,
  knownStaples: ReadonlySet<string> = NO_STAPLES,
) => {
  const [draft, setDraft] = useState<RecipeDraft>(initialDraft);

  const reset = () => setDraft(initialDraft);

  const setField = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  // Returns false when the ingredient is invalid (empty name, bad quantity,
  // unit without quantity) or already in the list with the same quantity/unit.
  // Quantity arrives as raw text and is validated here (comma/dot tolerant).
  const addIngredient = (nameText: string, quantityText = "", unitText = "") => {
    const name = nameText.trim();
    const unit = unitText.trim();
    const quantity = quantityText.trim();
    if (!name) return false;
    if (quantity) {
      if (parseQuantityText(quantity) === null) return false;
    } else if (unit) {
      // A unit is only allowed with a quantity.
      return false;
    }
    const exists = draft.ingredients.some(
      (ingredient) =>
        ingredient.name.toLowerCase() === name.toLowerCase() &&
        ingredient.quantity.trim() === quantity &&
        ingredient.unit.trim().toLowerCase() === unit.toLowerCase(),
    );
    if (exists) return false;
    setDraft((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { name, quantity, unit, staple: knownStaples.has(normalizeIngredient(name)) },
      ],
    }));
    return true;
  };

  // Edits a single field of an existing row (per-row quantity/unit/name editing).
  const updateIngredient = (index: number, patch: Partial<Omit<DraftIngredient, "staple">>) =>
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ingredient, i) =>
        i === index ? { ...ingredient, ...patch } : ingredient,
      ),
    }));

  const removeIngredient = (index: number) =>
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));

  const setStaple = (index: number, staple: boolean) =>
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ingredient, i) =>
        i === index ? { ...ingredient, staple } : ingredient,
      ),
    }));

  const setImageFile = (imageFile: File) =>
    setDraft((prev) => ({ ...prev, imageFile }));

  const clearImage = () =>
    setDraft((prev) => ({ ...prev, imageId: null, imageFile: null }));

  return {
    draft,
    setField,
    addIngredient,
    updateIngredient,
    removeIngredient,
    setStaple,
    reset,
    setImageFile,
    clearImage,
  };
};

export type RecipeDraftControls = ReturnType<typeof useRecipeDraft>;
