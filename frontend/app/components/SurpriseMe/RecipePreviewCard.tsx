import { Card } from "@/components/ui/card";
import type { Recipe } from "../../types/recipe";
import { RecipeImage } from "../RecipeImage";

/** Read-only recipe card: same look as RecipeCard, without the link or actions. */
export const RecipePreviewCard = ({ recipe }: { recipe: Recipe }) => {
  return (
    <Card className="p-1 gap-1">
      <div className="flex h-[2lh] items-center text-base">
        <p className="line-clamp-2" title={recipe.name}>
          {recipe.name}
        </p>
      </div>
      <RecipeImage recipe={recipe} />
    </Card>
  );
};
