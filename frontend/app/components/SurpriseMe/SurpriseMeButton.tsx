"use client";

import { useState, useTransition } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Shuffle } from "lucide-react";
import { pickRandomRecipe, type RandomRecipeResult } from "../../catalog/actions";
import { SurpriseMeDialog } from "./SurpriseMeDialog";

/** "Surprise me" link under the catalog title: opens a random recipe matching the current search and filters. */
export const SurpriseMeButton = () => {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<RandomRecipeResult | null>(null);
  const [pending, startTransition] = useTransition();

  const pick = (excludeId?: string) =>
    startTransition(async () => {
      // The live URL holds the applied search and filters.
      const next = await pickRandomRecipe(window.location.search, excludeId);
      startTransition(() => setResult(next));
    });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setResult(null);
      pick();
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="inline-flex w-fit items-center gap-1 rounded-full text-xs text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
        Surprise me
        <Shuffle className="size-3" aria-hidden />
      </Dialog.Trigger>
      <SurpriseMeDialog
        result={result}
        pending={pending}
        onShuffle={() => pick(result?.status === "ok" ? result.recipe.id : undefined)}
        onNavigate={() => setOpen(false)}
      />
    </Dialog.Root>
  );
};
