"use client";

import { useActionState, useRef } from "react";
import { ListPlus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { addIngredientsToKeep } from "../catalog/[id]/actions";
import { startDeferredCopy, type DeferredCopy } from "../lib/deferredCopy";
import { formatIngredient } from "../lib/ingredients";
import type { AddToKeepState, RecipeIngredient } from "../types/recipe";

type AddIngredientsButtonProps = {
  recipeId: string;
  /** Copied to the clipboard if Google Keep can't be updated, with quantities
   *  and units included ("1.5 cup sugar", "2 eggs"), one per line. */
  ingredients: RecipeIngredient[];
  size?: "default" | "lg";
  className?: string;
};

const initialState: AddToKeepState = { status: "idle" };

export const AddIngredientsButton = ({
  recipeId,
  ingredients,
  size = "default",
  className,
}: AddIngredientsButtonProps) => {
  const toast = useToast();
  const pendingCopy = useRef<DeferredCopy | null>(null);

  const [, formAction, pending] = useActionState(
    async (prev: AddToKeepState): Promise<AddToKeepState> => {
      const copy = pendingCopy.current ?? startDeferredCopy();
      pendingCopy.current = null;

      const next = await addIngredientsToKeep(recipeId, prev);
      if (next.status === "success") {
        copy.cancel();
        toast.add({ title: next.message, type: "success" });
        return next;
      }

      // A save failure is an error state; the clipboard fallback must not mask it.
      if (next.saveFailed) {
        copy.cancel();
        toast.add({ type: "error", title: next.message });
        return next;
      }

      const copied = await copy.copy(
        ingredients.map((ingredient) => formatIngredient(ingredient)).join("\n"),
      );
      toast.add(
        copied
          ? {
              type: "warning",
              title: next.message,
              description: "Ingredients copied to your clipboard instead.",
            }
          : {
              type: "error",
              title: next.message,
              description: "The recipe was saved, but we couldn't copy the ingredients either.",
            },
      );
      return next;
    },
    initialState,
  );

  return (
    <form
      action={formAction}
      // Reserve the clipboard while the click still counts as a user gesture.
      onSubmit={() => {
        pendingCopy.current = startDeferredCopy();
      }}
      className={className}
    >
      <Button
        type="submit"
        variant="secondary"
        size={size}
        className={cn("w-full", size === "lg" && "text-base")}
        disabled={pending}
      >
        {pending ? "Adding..." : "Add ingredients"}
        <ListPlus />
      </Button>
    </form>
  );
};
