import { X } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "cn";

const filterPillVariants = cva(
  "inline-flex items-center gap-1 rounded-2xl p-1 text-xs whitespace-nowrap shadow-[0_1px_4px_rgba(0,0,0,0.25)] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
  {
    variants: {
      selected: {
        false: "bg-card text-card-foreground hover:bg-muted",
        true: "bg-primary pr-1.5 text-primary-foreground hover:bg-primary/80",
      },
    },
    defaultVariants: { selected: false },
  },
);

type FilterPillProps = Omit<React.ComponentProps<"button">, "type"> & {
  selected: boolean;
};

/** Toggleable filter chip (Figma "Chip" 26:1213). Shows an × while active: clicking removes it. */
export const FilterPill = ({ selected, className, children, ...props }: FilterPillProps) => {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(filterPillVariants({ selected }), className)}
      {...props}
    >
      {children}
      {selected && <X className="size-3" aria-hidden />}
    </button>
  );
};
