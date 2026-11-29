"use client";

import { useActionState, useState } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Trash } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DialogCloseIcon,
  DialogFooter,
  DialogHeader,
  dialogBackdropClassName,
  dialogCloseClassName,
  dialogDescriptionClassName,
  dialogPopupClassName,
  dialogTitleClassName,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "cn";
import { deleteRecipe } from "../../catalog/[id]/actions";
import type { DeleteRecipeState } from "../../types/recipe";
import { DeleteSubmitButton } from "./DeleteSubmitButton";

type DeleteRecipeButtonProps = {
  recipeId: string;
  recipeName: string;
};

const initialState: DeleteRecipeState = { status: "idle" };

export const DeleteRecipeButton = ({ recipeId, recipeName }: DeleteRecipeButtonProps) => {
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
        <AlertDialog.Backdrop className={dialogBackdropClassName} />
        <AlertDialog.Popup className={dialogPopupClassName}>
          <DialogHeader
            title={<AlertDialog.Title className={dialogTitleClassName}>Delete recipe?</AlertDialog.Title>}
            close={
              <AlertDialog.Close aria-label="Close" className={dialogCloseClassName}>
                <DialogCloseIcon />
              </AlertDialog.Close>
            }
          />
          <AlertDialog.Description className={dialogDescriptionClassName}>
            “{recipeName}” will be permanently deleted. This can&apos;t be undone.
          </AlertDialog.Description>
          <form action={formAction}>
            <DialogFooter>
              <AlertDialog.Close
                type="button"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "bg-card text-base hover:bg-muted",
                )}
              >
                Cancel
              </AlertDialog.Close>
              <DeleteSubmitButton />
            </DialogFooter>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
