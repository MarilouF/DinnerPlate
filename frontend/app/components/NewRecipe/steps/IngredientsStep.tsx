"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RecipeDraftControls } from "../useRecipeDraft";
import { fieldInputClassName } from "../FormField";
import { IngredientRow } from "../IngredientRow";
import { StapleInfo } from "../StapleInfo";

type IngredientsStepProps = Pick<
  RecipeDraftControls,
  "draft" | "addIngredient" | "removeIngredient" | "setStaple"
>;

export const IngredientsStep = ({
  draft,
  addIngredient,
  removeIngredient,
  setStaple,
}: IngredientsStepProps) => {
  const [newIngredient, setNewIngredient] = useState("");

  const submitIngredient = () => {
    if (addIngredient(newIngredient)) setNewIngredient("");
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-end justify-between border-b pb-0.5">
        <label htmlFor="new-ingredient" className="text-lg">
          Ingredients
        </label>
        <div className="pr-6">
          <StapleInfo />
        </div>
      </div>
      <ul className="pb-2">
        {draft.ingredients.map((ingredient, index) => (
          <IngredientRow
            key={ingredient.name}
            ingredient={ingredient}
            onStapleChange={(staple) => setStaple(index, staple)}
            onRemove={() => removeIngredient(index)}
          />
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <Input
          id="new-ingredient"
          value={newIngredient}
          onChange={(event) => setNewIngredient(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            submitIngredient();
          }}
          placeholder="Add an ingredient..."
          className={fieldInputClassName}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Add ingredient"
          onClick={submitIngredient}
        >
          <Plus />
        </Button>
      </div>
    </div>
  );
};
