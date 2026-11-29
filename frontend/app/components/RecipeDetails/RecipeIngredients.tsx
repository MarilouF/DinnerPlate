import { cn } from "cn";
import { Card } from "@/components/ui/card";

type RecipeIngredientsProps = {
  required: string[];
  staples: string[];
};

/**
 * One flowed list: required ingredients first (filled bullet), then staples,
 * which are muted with a hollow bullet since they're usually already on hand.
 */
export const RecipeIngredients = ({ required, staples }: RecipeIngredientsProps) => {
  if (required.length + staples.length === 0) return null;

  const items = [
    ...required.map((name) => ({ name, staple: false })),
    ...staples.map((name) => ({ name, staple: true })),
  ];

  return (
    <Card className="gap-2 p-2">
      <ul className="columns-2 gap-4 pl-6">
        {items.map(({ name, staple }) => (
          <li
            key={`${staple ? "staple" : "required"}:${name}`}
            className={cn(
              "break-inside-avoid first-letter:uppercase",
              staple ? "list-[circle] text-muted-foreground" : "list-disc",
            )}
          >
            {name}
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
