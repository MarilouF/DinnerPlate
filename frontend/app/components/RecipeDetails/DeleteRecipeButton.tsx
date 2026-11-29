"use client";

import { useActionState, useState } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Trash } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "cn";
import { deleteRecipe } from "../../catalog/[id]/actions";
import type { DeleteRecipeState } from "../../types/recipe";
import { DeleteSubmitButton } from "./DeleteSubmitButton";

type DeleteRecipeButtonProps = {
  recipeId: string;
};

const initialState: DeleteRecipeState = { status: "idle" };

export const DeleteRecipeButton = ({ recipeId }: DeleteRecipeButtonProps) => {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  // On success the action redirects to /catalog; it only returns on failure.
  const [, formAction] = useActionState(async (prev: DeleteRecipeState) => {
    const next = await deleteRecipe(recipeId, prev);
    if (next.status === "error") {
      setOpen(false);
      toast.add({ type: "error", title: next.message });
    }
    return next;
  }, initialState);

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger
        aria-label="Delete recipe"
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "shrink-0 text-icon-danger hover:text-icon-danger",
        )}
      >
        <Trash className="size-6" />
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 bg-black/30 backdrop-blur-[6px] transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-1 rounded-2xl bg-background p-1 shadow-[4px_12px_6px_rgba(0,0,0,0.15)] transition-all data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <AlertDialog.Title className="px-4 py-4 text-center text-2xl">
            Are you sure you want to delete?
          </AlertDialog.Title>
          <form action={formAction} className="flex flex-col gap-1">
            <AlertDialog.Close
              type="button"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "w-full bg-card text-base hover:bg-muted",
              )}
            >
              Cancel
            </AlertDialog.Close>
            <DeleteSubmitButton />
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
