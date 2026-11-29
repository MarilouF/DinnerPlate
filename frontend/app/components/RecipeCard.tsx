import { Card } from "@/components/ui/card";
import { Recipe } from "../types/recipe";
import { Blob1 } from "@/components/ui/blob";
import { Chip } from "@/components/ui/chip";
import { BowlChopsticks, ChefHat, CookingPot, ListPlus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type RecipeCardProps = {
  recipe: Recipe;
};

export const RecipeCard = ({ recipe }: RecipeCardProps) => {
  return (
    <Card className="p-1 gap-1">
      <div className="flex h-[2lh] items-center text-base">
        <p className="line-clamp-2">{recipe.name}</p>
      </div>
      <RecipeImage recipe={recipe} />
      {/* TODO: Add ingredients button */}
      {/* <Button variant="secondary">
        <p>Add ingredients</p>
        <ListPlus className="h-4 w-4" />
      </Button> */}
    </Card>
  );
};

const RecipeImage = ({ recipe }: RecipeCardProps) => {
  return (
    // TODO: Use image or "randomize" blob and use correct icon
    <div className="relative flex w-full aspect-square items-center justify-center">
      <Blob1 className="absolute inset-x-0 top-0 mx-auto h-[80%] w-[90%]" />
      <BowlChopsticks
        strokeWidth={1}
        className="absolute top-[45%] h-[40%] w-[40%] -translate-y-1/2"
      />
      <RecipeChips className="absolute bottom-1 right-1" recipe={recipe} />
    </div>
  );
};

type RecipeChipProps = {
  className?: string;
  recipe: Recipe;
};
const RecipeChips = ({ className, recipe }: RecipeChipProps) => {
  // TODO: Use correct variants
  return (
    <div className={cn("flex gap-1 h-fit", className)}>
      <Chip variant="success">
        <ChefHat className="h-4 w-4" />
        <p>{recipe.prep_time_minutes}m</p>
      </Chip>
      <Chip variant="success">
        <CookingPot className="h-4 w-4" />
        <p>{recipe.cook_time_minutes}m</p>
      </Chip>
    </div>
  );
};
