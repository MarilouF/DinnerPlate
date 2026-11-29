"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { removeRecipe } from "../../lib/fetchRecipes";
import type { AddToKeepState } from "../../types/recipe";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://backend:5000/api";

export async function deleteRecipe(id: string) {
  await removeRecipe(id);
  revalidatePath("/catalog");
  redirect("/catalog");
}

type KeepResult = { added: string[]; incremented: string[] };

export async function addIngredientsToKeep(
  recipeId: string,
  _prev: AddToKeepState,
): Promise<AddToKeepState> {
  try {
    const response = await fetch(
      `${API_URL}/keep/recipes/${encodeURIComponent(recipeId)}/ingredients`,
      { method: "POST" },
    );
    if (response.status === 404) {
      return { status: "error", message: "Recipe not found" };
    }
    if (!response.ok) {
      return { status: "error", message: "Couldn't reach Google Keep" };
    }
    const { added, incremented }: KeepResult = await response.json();
    const count = added.length + incremented.length;
    return {
      status: "success",
      message: `Added ${count} ingredient${count === 1 ? "" : "s"} to your list`,
    };
  } catch (error) {
    console.error("Error adding ingredients to Keep:", error);
    return { status: "error", message: "Couldn't reach Google Keep" };
  }
}
