import Image from "next/image";
import { Duration, Effort, Recipe, RecipeType } from "../types/recipe";
import { recipeImageUrl } from "../lib/recipeImageUrl";
import { Blob1, Blob2, Blob3 } from "@/components/ui/blob";
import { Chip } from "@/components/ui/chip";
import {
  BowlChopsticks,
  Broccoli,
  CakeSlice,
  ChefHat,
  CookingPot,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { cva, type VariantProps } from "class-variance-authority";

const blobVariants = cva("absolute inset-x-0 mx-auto h-[80%] w-[90%]", {
  variants: {
    size: {
      default: "top-0",
      lg: "top-[5%]",
    },
  },
  defaultVariants: { size: "default" },
});

const chipVariants = cva("", {
  variants: {
    size: {
      default: "",
      lg: "p-2",
    },
  },
  defaultVariants: { size: "default" },
});

const chipIconVariants = cva("", {
  variants: {
    size: {
      default: "size-4",
      lg: "size-6",
    },
  },
  defaultVariants: { size: "default" },
});

type RecipeImageSize = VariantProps<typeof blobVariants>["size"];

const MinutesUnit: Record<NonNullable<RecipeImageSize>, string> = {
  default: "m",
  lg: "min.",
};

type RecipeImageProps = {
  recipe: Recipe;
  size?: RecipeImageSize;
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

// Rendered widths, so next/image picks a fitting size (cards: 2–5 per row; details: max-w-md).
const ImageSizes: Record<NonNullable<RecipeImageSize>, string> = {
  default: "(min-width: 640px) 33vw, 50vw",
  lg: "448px",
};

export const RecipeImage = ({ recipe, size }: RecipeImageProps) => {
  return (
    <div className="relative flex w-full aspect-square items-center justify-center">
      {recipe.imageId ? (
        <Image
          src={recipeImageUrl(recipe.imageId)}
          alt={recipe.name}
          fill
          sizes={ImageSizes[size ?? "default"]}
          className="rounded-2xl object-cover"
        />
      ) : (
        <RecipeIllustration recipe={recipe} size={size} />
      )}
      <RecipeChips
        className="absolute bottom-1 right-1"
        recipe={recipe}
        size={size}
      />
    </div>
  );
};

/** Fallback when a recipe has no photo: a blob (stable per recipe) with its type icon. */
const RecipeIllustration = ({ recipe, size }: RecipeImageProps) => {
  const RecipeTypeIcon = RecipeTypeIcons[recipe.type];
  const { Blob, color } = getBlobStyle(recipe.id);
  return (
    <>
      <Blob className={cn(blobVariants({ size }), color)} />
      <RecipeTypeIcon
        strokeWidth={1}
        className="absolute top-[45%] h-[40%] w-[40%] -translate-y-1/2"
      />
    </>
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
  size?: RecipeImageSize;
};
const RecipeChips = ({ className, recipe, size }: RecipeChipProps) => {
  const unit = MinutesUnit[size ?? "default"];
  return (
    <div className={cn("flex gap-1 h-fit", className)}>
      <Chip
        variant={EffortVariant[recipe.effort]}
        className={chipVariants({ size })}
      >
        <ChefHat className={chipIconVariants({ size })} />
        <p>
          {recipe.prepTimeMinutes}
          {unit}
        </p>
      </Chip>
      <Chip
        variant={DurationVariant[recipe.duration]}
        className={chipVariants({ size })}
      >
        <CookingPot className={chipIconVariants({ size })} />
        <p>
          {recipe.cookTimeMinutes}
          {unit}
        </p>
      </Chip>
    </div>
  );
};
