import { useState } from "react";
import { normalizeIngredient } from "../../lib/ingredients";
import type { RecipeDraft } from "../../types/recipe";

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

  // Returns false when the ingredient is empty or already in the list.
  const addIngredient = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const exists = draft.ingredients.some(
      (ingredient) => ingredient.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return false;
    setDraft((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { name: trimmed, staple: knownStaples.has(normalizeIngredient(trimmed)) },
      ],
    }));
    return true;
  };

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
    removeIngredient,
    setStaple,
    reset,
    setImageFile,
    clearImage,
  };
};

export type RecipeDraftControls = ReturnType<typeof useRecipeDraft>;
