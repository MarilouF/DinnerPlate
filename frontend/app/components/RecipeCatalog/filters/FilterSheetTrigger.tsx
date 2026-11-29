import { Funnel } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

type FilterSheetTriggerProps = React.ComponentProps<"button"> & {
  /** Shows a dot when any filter is applied. */
  active?: boolean;
};

export const filterTriggerClassName = cn(
  buttonVariants({ variant: "ghost", size: "icon" }),
  "relative shrink-0",
);

/** Funnel button look, shared by the live trigger and the loading fallback. */
export const FilterSheetTriggerIcon = ({ active }: { active?: boolean }) => (
  <>
    <Funnel className="size-6" aria-hidden />
    {active && (
      <span className="absolute top-1 right-1 size-2 rounded-full bg-primary ring-2 ring-background" />
    )}
  </>
);

/** Disabled stand-in while the URL params load. */
export const FilterSheetTriggerFallback = ({ className, ...props }: FilterSheetTriggerProps) => (
  <button
    type="button"
    disabled
    aria-label="Filters"
    className={cn(filterTriggerClassName, className)}
    {...props}
  >
    <FilterSheetTriggerIcon />
  </button>
);
