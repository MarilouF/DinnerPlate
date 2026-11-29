import { Card } from "@/components/ui/card";
import { Recipe } from "../../types/recipe";
import { RecipeImage } from "../RecipeImage";

type RecipeDetailsImageProps = {
  recipe: Recipe;
};

export const RecipeDetailsImage = ({ recipe }: RecipeDetailsImageProps) => {
  return (
    <Card className="p-1">
      <RecipeImage recipe={recipe} size="lg" />
    </Card>
  );
};
