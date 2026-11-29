import { Dialog } from "@base-ui/react/dialog";
import { Shuffle } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  DialogCloseIcon,
  DialogHeader,
  dialogBackdropClassName,
  dialogCloseClassName,
  dialogPopupClassName,
  dialogTitleClassName,
} from "@/components/ui/dialog";
import type { RandomRecipeResult } from "../../catalog/actions";
import { RecipeCard } from "../RecipeCard";
import { RecipePreviewCard } from "./RecipePreviewCard";

type SurpriseMeDialogProps = {
  /** null until the first pick resolves. */
  result: RandomRecipeResult | null;
  pending: boolean;
  onShuffle: () => void;
  /** Called when the card is clicked (it navigates to the recipe). */
  onNavigate: () => void;
};

/** Dialog body (Figma "Surprise Me" 88:1577): title, a recipe card, and "Other recipe". */
export const SurpriseMeDialog = ({ result, pending, onShuffle, onNavigate }: SurpriseMeDialogProps) => {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop className={dialogBackdropClassName} />
      <Dialog.Popup className={cn(dialogPopupClassName, "max-w-xs")}>
        <DialogHeader
          title={<Dialog.Title className={dialogTitleClassName}>Surprise me!</Dialog.Title>}
          close={
            <Dialog.Close aria-label="Close" className={dialogCloseClassName}>
              <DialogCloseIcon />
            </Dialog.Close>
          }
        />
        <div aria-live="polite" className="flex min-h-40 w-full justify-center">
          {result === null ? (
            <CardSkeleton />
          ) : result.status === "ok" ? (
            <div
              className={cn("w-44 transition-opacity", pending && "opacity-60")}
              onClickCapture={(event) => {
                // Following the card's link: close, so the dialog isn't still open when coming back.
                if ((event.target as HTMLElement).closest("a")) onNavigate();
              }}
            >
              {result.preview ? (
                <RecipePreviewCard key={result.recipe.id} recipe={result.recipe} />
              ) : (
                <RecipeCard key={result.recipe.id} recipe={result.recipe} />
              )}
            </div>
          ) : (
            <p className="self-center px-4 text-center text-muted-foreground">
              {result.status === "empty"
                ? "No recipes match your search and filters."
                : "Couldn't pick a recipe."}
            </p>
          )}
        </div>
        {result?.status !== "empty" && (
          <Button
            size="lg"
            className="w-full text-base"
            onClick={onShuffle}
            disabled={pending || result === null}
          >
            Other recipe
            <Shuffle />
          </Button>
        )}
      </Dialog.Popup>
    </Dialog.Portal>
  );
};

const CardSkeleton = () => (
  <div className="flex w-44 flex-col gap-1 rounded-xl bg-card p-1" aria-label="Picking a recipe">
    <div className="h-[2lh] w-3/4 animate-pulse self-center rounded-md bg-muted" />
    <div className="aspect-square w-full animate-pulse rounded-lg bg-muted" />
    <div className="h-8 w-full animate-pulse rounded-full bg-muted" />
  </div>
);
