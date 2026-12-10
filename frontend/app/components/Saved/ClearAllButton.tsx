"use client";

import { useActionState, useState } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { BookmarkX } from "lucide-react";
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
import { clearSavedList } from "../../saved/actions";
import type { SavedActionState } from "../../types/recipe";

const initialState: SavedActionState = { status: "idle" };

/** "Clear all" for the saved list, with a confirmation step; recipes stay in the catalog. */
export const ClearAllButton = () => {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [, formAction, pending] = useActionState(
    async (prev: SavedActionState): Promise<SavedActionState> => {
      const next = await clearSavedList(prev);
      if (next.status === "error") {
        toast.add({ type: "error", title: next.message });
      } else {
        setOpen(false);
        toast.add({ type: "success", title: "Saved list cleared" });
      }
      return next;
    },
    initialState,
  );

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger
        className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "text-base")}
      >
        Clear all
        <BookmarkX />
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={dialogBackdropClassName} />
        <AlertDialog.Popup className={dialogPopupClassName}>
          <DialogHeader
            title={
              <AlertDialog.Title className={dialogTitleClassName}>
                Clear saved list?
              </AlertDialog.Title>
            }
            close={
              <AlertDialog.Close aria-label="Close" className={dialogCloseClassName}>
                <DialogCloseIcon />
              </AlertDialog.Close>
            }
          />
          <AlertDialog.Description className={dialogDescriptionClassName}>
            All recipes will be removed from your saved list. The recipes themselves stay in
            your catalog.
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
              <button
                type="submit"
                disabled={pending}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-card text-base text-foreground hover:bg-muted",
                )}
              >
                {pending ? "Clearing..." : "Clear all"}
              </button>
            </DialogFooter>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};