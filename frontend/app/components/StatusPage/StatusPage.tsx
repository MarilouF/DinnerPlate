import Link from "next/link";
import { RotateCw, type LucideIcon } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";

const iconBadgeVariants = cva("flex size-20 items-center justify-center rounded-full", {
  variants: {
    tone: {
      danger: "bg-danger [&_svg]:text-icon-danger",
      neutral: "bg-blob-yellow [&_svg]:text-icon-warning",
    },
  },
});

type StatusPageProps = {
  icon: LucideIcon;
  tone: "danger" | "neutral";
  title: string;
  message: string;
  onRetry?: () => void;
};

/** Full-page state shared by the error, global-error and not-found pages. */
export const StatusPage = ({ icon: Icon, tone, title, message, onRetry }: StatusPageProps) => {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center"
    >
      <div className={iconBadgeVariants({ tone })}>
        <Icon className="size-10" />
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl">{title}</h1>
        <p className="text-muted-foreground">{message}</p>
      </div>
      <div className="flex w-full flex-col gap-1">
        {onRetry && (
          <Button size="lg" className="w-full text-base" onClick={onRetry}>
            Try again
            <RotateCw />
          </Button>
        )}
        <Link
          href="/catalog"
          className={cn(
            onRetry
              ? cn(buttonVariants({ variant: "ghost", size: "lg" }), "bg-card hover:bg-muted")
              : buttonVariants({ size: "lg" }),
            "w-full text-base",
          )}
        >
          Back to recipes
        </Link>
      </div>
    </div>
  );
};
