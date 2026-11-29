"use client";

import { Popover } from "@base-ui/react/popover";
import { Info } from "lucide-react";

export const StapleInfo = () => {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="What is a staple?"
        className="flex items-center gap-0.5 text-xs text-muted-foreground"
      >
        Staple
        <Info className="size-3" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={4}>
          <Popover.Popup className="max-w-60 rounded-md bg-popover p-2 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10">
            Staples are pantry items you usually have on hand, like salt or oil.
            Ingredients you&apos;ve marked as staples before are pre-checked; untick one if this
            recipe needs a lot of it.
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
