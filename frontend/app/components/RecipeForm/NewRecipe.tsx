import { connection } from "next/server";
import { createRecipe } from "../../catalog/new/actions";
import { fetchKnownStaples } from "../../lib/recipesApi";
import { RecipeForm } from "./RecipeForm";

export const NewRecipe = async () => {
  // Load the staple memory per request (never at build time).
  await connection();
  // Staple memory is a nicety: if it can't load, the form still works.
  const knownStaples = await fetchKnownStaples().catch(() => []);
  return <RecipeForm action={createRecipe} knownStaples={knownStaples} />;
};
