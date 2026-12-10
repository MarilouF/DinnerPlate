import { cn } from "cn";
import { Card } from "@/components/ui/card";
import { formatIngredient } from "../../lib/ingredients";
import type { RecipeIngredient } from "../../types/recipe";

type RecipeIngredientsProps = {
  required: RecipeIngredient[];
  staples: RecipeIngredient[];
};

/**
 * One flowed list: required ingredients first (filled bullet), then staples,
 * which are muted with a hollow bullet since they're usually already on hand.
 * Ingredients display as "1.5 cup sugar" / "2 eggs", or just their name when
 * they have no quantity.
 */
export const RecipeIngredients = ({ required, staples }: RecipeIngredientsProps) => {
  if (required.length + staples.length === 0) return null;

  const items = [
    ...required.map((ingredient) => ({ ingredient, staple: false })),
    ...staples.map((ingredient) => ({ ingredient, staple: true })),
  ];

  return (
    <Card className="gap-2 p-2">
      <ul className="columns-2 gap-4 pl-6">
        {items.map(({ ingredient, staple }, index) => (
          <li
            key={`${staple ? "staple" : "required"}:${index}:${ingredient.name}`}
            className={cn(
              "break-inside-avoid first-letter:uppercase",
              staple ? "list-[circle] text-muted-foreground" : "list-disc",
            )}
          >
            {formatIngredient(ingredient)}
            {staple && <span className="sr-only"> (staple)</span>}
          </li>
        ))}
      </ul>
      {staples.length > 0 && (
        <p className="pl-2 text-xs text-muted-foreground" aria-hidden>
          ○ Staple, usually on hand
        </p>
      )}
    </Card>
  );
};