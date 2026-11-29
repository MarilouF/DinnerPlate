"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { removeRecipe } from "../../lib/fetchRecipes";
import type { AddToKeepState, DeleteRecipeState } from "../../types/recipe";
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
  revalidatePath("/catalog");
  redirect("/catalog");
}

type KeepResult = { added: string[]; incremented: string[] };

export async function addIngredientsToKeep(
  recipeId: string,
  _prev: AddToKeepState,
): Promise<AddToKeepState> {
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
      message: isNotFound(error) ? "Recipe not found" : "Couldn't reach Google Keep",
    };
  }
}
