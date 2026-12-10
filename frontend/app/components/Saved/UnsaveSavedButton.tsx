"use client";

import { useActionState } from "react";
import { BookmarkMinus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "cn";
import { unsaveSavedRecipe } from "../../saved/actions";
import type { SavedActionState } from "../../types/recipe";

type UnsaveSavedButtonProps = {
  recipeId: string;
  recipeName: string;
};

const initialState: SavedActionState = { status: "idle" };

/** Removes a recipe from the saved list (it stays in the catalog); the grid revalidates. */
export const UnsaveSavedButton = ({ recipeId, recipeName }: UnsaveSavedButtonProps) => {
  const toast = useToast();
  const [, formAction, pending] = useActionState(
    async (prev: SavedActionState): Promise<SavedActionState> => {
      const next = await unsaveSavedRecipe(recipeId, prev);
      if (next.status === "error") {
        toast.add({ type: "error", title: next.message });
      } else {
        toast.add({ type: "success", title: `Removed “${recipeName}” from saved recipes` });
      }
      return next;
    },
    initialState,
  );

  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        aria-label={`Remove ${recipeName} from saved recipes`}
        className={cn(
          buttonVariants({ variant: "secondary", size: "icon" }),
          "rounded-full shadow-sm disabled:opacity-50",
        )}
      >
        <BookmarkMinus className="size-5" />
      </button>
    </form>
  );
};