import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Recipe } from "../types/recipe";
import { RecipeImage } from "./RecipeImage";

type RecipeCardProps = {
  recipe: Recipe;
};

export const RecipeCard = ({ recipe }: RecipeCardProps) => {
  return (
    <Link
      href={`/catalog/${recipe.id}`}
      className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="p-1 gap-1 transition-shadow group-hover:ring-foreground/25">
        <div className="flex h-[2lh] items-center text-base">
          <p className="line-clamp-2" title={recipe.name}>
            {recipe.name}
          </p>
        </div>
        <RecipeImage recipe={recipe} />
        {/* TODO: Add ingredients button */}
        {/* <Button variant="secondary">
          <p>Add ingredients</p>
          <ListPlus className="h-4 w-4" />
        </Button> */}
      </Card>
    </Link>
  );
};
