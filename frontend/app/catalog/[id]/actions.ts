"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { removeRecipe } from "../../lib/fetchRecipes";

export async function deleteRecipe(id: string) {
  await removeRecipe(id);
  revalidatePath("/catalog");
  redirect("/catalog");
}
