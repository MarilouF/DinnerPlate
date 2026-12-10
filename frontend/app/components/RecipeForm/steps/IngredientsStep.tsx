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
  "draft" | "addIngredient" | "updateIngredient" | "removeIngredient" | "setStaple"
>;

export const IngredientsStep = ({
  draft,
  addIngredient,
  updateIngredient,
  removeIngredient,
  setStaple,
}: IngredientsStepProps) => {
  // Quantity and unit are raw text while typing; they're parsed on add.
  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [newUnit, setNewUnit] = useState("");

  const submitIngredient = () => {
    const added = addIngredient(newName, newQuantity, newUnit);
    if (added) {
      setNewName("");
      setNewQuantity("");
      setNewUnit("");
    }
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
            key={`${index}:${ingredient.name}`}
            ingredient={ingredient}
            onStapleChange={(staple) => setStaple(index, staple)}
            onChange={(patch) => updateIngredient(index, patch)}
            onRemove={() => removeIngredient(index)}
          />
        ))}
      </ul>
      <div className="flex items-center gap-1">
        <Input
          value={newQuantity}
          onChange={(event) => setNewQuantity(event.target.value)}
          aria-label="New ingredient quantity"
          inputMode="decimal"
          placeholder="Qty"
          className={`${fieldInputClassName} w-14 px-2`}
        />
        <Input
          value={newUnit}
          onChange={(event) => setNewUnit(event.target.value)}
          aria-label="New ingredient unit"
          placeholder="Unit"
          className={`${fieldInputClassName} w-20 px-2`}
        />
        <Input
          id="new-ingredient"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            submitIngredient();
          }}
          placeholder="Add an ingredient..."
          className={`${fieldInputClassName} flex-1`}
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