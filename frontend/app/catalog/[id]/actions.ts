"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveRecipe } from "../../lib/recipeDraft";
import { removeRecipe, updateRecipe as putRecipe } from "../../lib/recipesApi";
import { saveRecipeToSavedList } from "../../saved/actions";
import type {
  AddToKeepState,
  CreateRecipeState,
  DeleteRecipeState,
  RecipeDraft,
} from "../../types/recipe";
import { apiFetch, isNotFound } from "../../lib/apiFetch";

export async function deleteRecipe(
  id: string,
  _prev: DeleteRecipeState,
): Promise<DeleteRecipeState> {
  try {
    await removeRecipe(id);
  } catch (error) {
    console.error("Error deleting recipe:", error);
    return { status: "error", message: "Couldn't delete the recipe" };
  }
  // redirect() throws, so it stays outside the try.
  revalidatePath("/catalog", "layout");
  redirect("/catalog");
}

export async function updateRecipe(
  id: string,
  _prev: CreateRecipeState,
  draft: RecipeDraft,
): Promise<CreateRecipeState> {
  const result = await saveRecipe(draft, (recipe) => putRecipe(id, recipe));
  if (!("id" in result)) return result;

  // redirect() throws, so it runs only after saving succeeded.
  revalidatePath("/catalog", "layout");
  redirect(`/catalog/${encodeURIComponent(result.id)}`);
}

type KeepResult = { added: string[]; incremented: string[] };

export async function addIngredientsToKeep(
  recipeId: string,
  _prev: AddToKeepState,
): Promise<AddToKeepState> {
  // Saving is the part that must succeed; the Keep push is best-effort after it.
  try {
    await saveRecipeToSavedList(recipeId);
  } catch (error) {
    console.error("Error saving recipe:", error);
    return {
      status: "error",
      saveFailed: true,
      message: isNotFound(error) ? "Recipe not found" : "Couldn't save the recipe",
    };
  }

  try {
    const { added, incremented } = await apiFetch<KeepResult>(
      `/keep/recipes/${encodeURIComponent(recipeId)}/ingredients`,
      { method: "POST" },
    );
    const count = added.length + incremented.length;
    return {
      status: "success",
      message: `Added ${count} ingredient${count === 1 ? "" : "s"} to your list`,
    };
  } catch (error) {
    console.error("Error adding ingredients to Keep:", error);
    return {
      status: "error",
      message: isNotFound(error)
        ? "Recipe not found"
        : "Recipe saved, but couldn't reach Google Keep",
    };
  }
}
