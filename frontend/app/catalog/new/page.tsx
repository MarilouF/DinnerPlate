import { RecipeForm } from "../../components/RecipeForm/RecipeForm";
import { createRecipe } from "./actions";

export default function NewRecipePage() {
  return <RecipeForm action={createRecipe} />;
}
