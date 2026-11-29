import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Recipe } from "../types/recipe";
import { AddIngredientsButton } from "./AddIngredientsButton";
import { RecipeImage } from "./RecipeImage";

type RecipeCardProps = {
  recipe: Recipe;
};

export const RecipeCard = ({ recipe }: RecipeCardProps) => {
  return (
    <Card className="p-1 gap-1 transition-shadow has-[a:hover]:ring-foreground/25">
      <Link
        href={`/catalog/${encodeURIComponent(recipe.id)}`}
        className="flex flex-col gap-1 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="flex h-[2lh] items-center text-base">
          <p className="line-clamp-2" title={recipe.name}>
            {recipe.name}
          </p>
        </div>
        <RecipeImage recipe={recipe} />
      </Link>
      {recipe.requiredIngredients.length > 0 && (
        <AddIngredientsButton recipeId={recipe.id} ingredients={recipe.requiredIngredients} />
      )}
    </Card>
  );
};
