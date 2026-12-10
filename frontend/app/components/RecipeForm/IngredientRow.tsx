import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { DraftIngredient } from "../../types/recipe";

type IngredientRowProps = {
  ingredient: DraftIngredient;
  onStapleChange: (staple: boolean) => void;
  onChange: (patch: Partial<Pick<DraftIngredient, "name" | "quantity" | "unit">>) => void;
  onRemove: () => void;
};

/**
 * One ingredient row: quantity + unit + name, editable per row (the row reads
 * as "1.5 cup sugar"); the unit is free text and empty by default.
 */
export const IngredientRow = ({
  ingredient,
  onStapleChange,
  onChange,
  onRemove,
}: IngredientRowProps) => {
  return (
    <li className="flex items-center gap-1 border-b py-2 text-sm">
      <Input
        value={ingredient.quantity}
        onChange={(event) => onChange({ quantity: event.target.value })}
        aria-label={`Quantity of ${ingredient.name || "ingredient"}`}
        inputMode="decimal"
        placeholder="Qty"
        className="w-14 px-2"
      />
      <Input
        value={ingredient.unit}
        onChange={(event) => onChange({ unit: event.target.value })}
        aria-label={`Unit of ${ingredient.name || "ingredient"}`}
        placeholder="Unit"
        className="w-20 px-2"
      />
      <Input
        value={ingredient.name}
        onChange={(event) => onChange({ name: event.target.value })}
        aria-label="Ingredient name"
        placeholder="Ingredient"
        className="flex-1 px-2 first-letter:uppercase"
      />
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
    </li>
  );
};