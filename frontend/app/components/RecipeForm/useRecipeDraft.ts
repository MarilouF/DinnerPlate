import { useState } from "react";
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
};

export const useRecipeDraft = (initialDraft: RecipeDraft = EMPTY_DRAFT) => {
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
      ingredients: [...prev.ingredients, { name: trimmed, staple: false }],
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

  return { draft, setField, addIngredient, removeIngredient, setStaple, reset };
};

export type RecipeDraftControls = ReturnType<typeof useRecipeDraft>;
