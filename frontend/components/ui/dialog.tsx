import { X } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

/**
 * Shared look for modal dialogs (base-ui Dialog and AlertDialog): soft dimmed
 * backdrop, rounded card with a header (title + close button), body and footer.
 * The parts stay base-ui's own; these are the class names and layout pieces.
 */
export const dialogBackdropClassName =
  "fixed inset-0 bg-foreground/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0";

export const dialogPopupClassName =
  "fixed top-1/2 left-1/2 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl bg-background p-5 text-foreground shadow-xl ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0";

export const dialogTitleClassName = "text-xl font-semibold leading-tight";

export const dialogDescriptionClassName = "text-muted-foreground";

export const dialogCloseClassName = cn(
  buttonVariants({ variant: "ghost", size: "icon" }),
  "-mt-1 -mr-1 shrink-0 text-muted-foreground hover:text-foreground",
);

/** Title on the left, close (×) on the right. Pass the dialog's own Title/Close parts. */
export const DialogHeader = ({ title, close }: { title: React.ReactNode; close: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-2">
    {title}
    {close}
  </div>
);

export const DialogCloseIcon = () => <X className="size-5" aria-hidden />;

/** Footer actions; buttons share the width. */
export const DialogFooter = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div className={cn("flex gap-2 *:flex-1", className)} {...props} />
);
