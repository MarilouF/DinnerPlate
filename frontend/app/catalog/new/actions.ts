"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveRecipe } from "../../lib/recipeDraft";
import { createRecipe as postRecipe } from "../../lib/recipesApi";
import type { CreateRecipeState, RecipeDraft } from "../../types/recipe";

export async function createRecipe(
  _prev: CreateRecipeState,
  draft: RecipeDraft,
): Promise<CreateRecipeState> {
  const result = await saveRecipe(draft, postRecipe);
  if (!("id" in result)) return result;

  // redirect() throws, so it runs only after saving succeeded.
  revalidatePath("/catalog", "layout");
  redirect(`/catalog/${encodeURIComponent(result.id)}`);
}
