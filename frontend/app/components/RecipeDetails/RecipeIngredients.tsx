import { Card } from "@/components/ui/card";

type RecipeIngredientsProps = {
  ingredients: string[];
};

export const RecipeIngredients = ({ ingredients }: RecipeIngredientsProps) => {
  if (ingredients.length === 0) return null;

  return (
    <Card className="p-2">
      <ul className="columns-2 gap-4 list-disc pl-6">
        {ingredients.map((ingredient) => (
          <li
            key={ingredient}
            className="break-inside-avoid first-letter:uppercase"
          >
            {ingredient}
          </li>
        ))}
      </ul>
    </Card>
  );
};
