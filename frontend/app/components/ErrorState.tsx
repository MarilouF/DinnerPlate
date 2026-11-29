import Link from "next/link";
import { CircleAlert, RotateCw } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
};

export const ErrorState = ({
  title = "Something went wrong",
  message = "We couldn't load this page. Please try again in a moment.",
  onRetry,
}: ErrorStateProps) => {
  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center"
    >
      <div className="flex size-20 items-center justify-center rounded-full bg-danger">
        <CircleAlert className="size-10 text-icon-danger" />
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
      </div>
    </div>
  );
};
