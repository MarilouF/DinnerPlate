import { Card } from "@/components/ui/card";
import { Duration, Effort, Recipe, RecipeType } from "../types/recipe";
import { Blob1, Blob2, Blob3 } from "@/components/ui/blob";
import { Chip } from "@/components/ui/chip";
import {
  BowlChopsticks,
  Broccoli,
  CakeSlice,
  ChefHat,
  CookingPot,
  ListPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type RecipeCardProps = {
  recipe: Recipe;
};

export const RecipeCard = ({ recipe }: RecipeCardProps) => {
  return (
    <Card className="p-1 gap-1">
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
  );
};

const RecipeTypeIcons: Record<RecipeType, LucideIcon> = {
  [RecipeType.mainMeal]: BowlChopsticks,
  [RecipeType.sideDish]: Broccoli,
  [RecipeType.dessert]: CakeSlice,
};

const Blobs = [Blob1, Blob2, Blob3];
const BlobColors = [
  "text-blob-lavender",
  "text-blob-green",
  "text-blob-yellow",
];

// Same id → same blob. hash % 9 picks one of the 9 shape × colour combos.
const getBlobStyle = (id: string) => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const combo = hash % 9;
  return { Blob: Blobs[Math.floor(combo / 3)], color: BlobColors[combo % 3] };
};

const RecipeImage = ({ recipe }: RecipeCardProps) => {
  const RecipeTypeIcon = RecipeTypeIcons[recipe.type];
  const { Blob, color } = getBlobStyle(recipe.id);
  return (
    // TODO: Use image
    <div className="relative flex w-full aspect-square items-center justify-center">
      <Blob
        className={cn(
          "absolute inset-x-0 top-0 mx-auto h-[80%] w-[90%]",
          color,
        )}
      />
      <RecipeTypeIcon
        strokeWidth={1}
        className="absolute top-[45%] h-[40%] w-[40%] -translate-y-1/2"
      />
      <RecipeChips className="absolute bottom-1 right-1" recipe={recipe} />
    </div>
  );
};

const EffortVariant: Record<Effort, "success" | "warning" | "danger"> = {
  [Effort.easy]: "success",
  [Effort.involved]: "warning",
  [Effort.demanding]: "danger",
};

const DurationVariant: Record<Duration, "success" | "warning" | "danger"> = {
  [Duration.quick]: "success",
  [Duration.timely]: "warning",
  [Duration.slowCooker]: "danger",
};

type RecipeChipProps = {
  className?: string;
  recipe: Recipe;
};
const RecipeChips = ({ className, recipe }: RecipeChipProps) => {
  return (
    <div className={cn("flex gap-1 h-fit", className)}>
      <Chip variant={EffortVariant[recipe.effort]}>
        <ChefHat className="h-4 w-4" />
        <p>{recipe.prepTimeMinutes}m</p>
      </Chip>
      <Chip variant={DurationVariant[recipe.duration]}>
        <CookingPot className="h-4 w-4" />
        <p>{recipe.cookTimeMinutes}m</p>
      </Chip>
    </div>
  );
};
