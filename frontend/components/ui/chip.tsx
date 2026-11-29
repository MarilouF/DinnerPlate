import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const chipVariants = cva(
  "inline-flex w-fit h-fit flex-row items-center gap-2 rounded-full px-2 py-1 text-sm font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        danger: "bg-danger text-danger-foreground",
        success: "bg-success text-success-foreground",
        warning: "bg-warning text-warning-foreground",
      },
    },
    defaultVariants: {
      variant: "success",
    },
  },
);

function Chip({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof chipVariants>) {
  return (
    <div
      data-slot="chip"
      className={cn(chipVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Chip, chipVariants };
