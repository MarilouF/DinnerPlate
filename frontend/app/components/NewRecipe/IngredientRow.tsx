import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { DraftIngredient } from "../../types/recipe";

type IngredientRowProps = {
  ingredient: DraftIngredient;
  onStapleChange: (staple: boolean) => void;
  onRemove: () => void;
};

export const IngredientRow = ({
  ingredient,
  onStapleChange,
  onRemove,
}: IngredientRowProps) => {
  return (
    <li className="flex items-center justify-between gap-2 border-b py-2 text-sm">
      <span className="first-letter:uppercase">{ingredient.name}</span>
      <div className="flex items-center gap-2">
        <Checkbox
          checked={ingredient.staple}
          onCheckedChange={onStapleChange}
          aria-label={`Mark ${ingredient.name} as staple`}
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${ingredient.name}`}
          className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-4" />
        </button>
      </div>
    </li>
  );
};
