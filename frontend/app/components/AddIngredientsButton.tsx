"use client";

import { useActionState, useRef } from "react";
import { ListPlus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { addIngredientsToKeep } from "../catalog/[id]/actions";
import { startDeferredCopy, type DeferredCopy } from "../lib/deferredCopy";
import type { AddToKeepState } from "../types/recipe";

type AddIngredientsButtonProps = {
  recipeId: string;
  /** Copied to the clipboard if Google Keep can't be updated. */
  ingredients: string[];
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

  const [state, formAction, pending] = useActionState(
    async (prev: AddToKeepState): Promise<AddToKeepState> => {
      const copy = pendingCopy.current ?? startDeferredCopy();
      pendingCopy.current = null;

      const next = await addIngredientsToKeep(recipeId, prev);
      if (next.status === "success") {
        copy.cancel();
        toast.add({ title: next.message, type: "success" });
        return next;
      }

      const copied = await copy.copy(ingredients.join("\n"));
      if (!copied) return next;
      toast.add({
        type: "warning",
        title: "Couldn't reach Google Keep",
        description: "Ingredients copied to your clipboard instead.",
      });
      return { status: "idle" };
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
      className={cn("flex flex-col gap-1", className)}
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
      {state.status === "error" && (
        <p role="alert" className="text-center text-xs text-destructive">
          {state.message} and couldn&apos;t copy the ingredients
        </p>
      )}
    </form>
  );
};
