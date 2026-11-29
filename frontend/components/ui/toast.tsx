"use client";

import { Toast } from "@base-ui/react/toast";
import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, ClipboardCheck, Info, X } from "lucide-react";

export const useToast = Toast.useToastManager;

export type ToastType = "success" | "warning" | "error" | "info";

const toastVariants = cva(
  "flex items-center gap-3 rounded-2xl py-3 pr-2 pl-4 text-foreground shadow-[4px_12px_6px_rgba(0,0,0,0.15)] ring-1 ring-foreground/10 transition-all duration-200 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 data-swiping:transition-none",
  {
    variants: {
      type: {
        success: "bg-success text-success-foreground",
        warning: "bg-warning text-warning-foreground",
        error: "bg-danger text-danger-foreground",
        info: "bg-card text-card-foreground",
      },
    },
    defaultVariants: { type: "info" },
  },
);

const toastIcons = {
  success: <CircleCheck className="size-5 shrink-0 text-icon-success" />,
  warning: <ClipboardCheck className="size-5 shrink-0 text-icon-warning" />,
  error: <CircleAlert className="size-5 shrink-0 text-icon-danger" />,
  info: <Info className="size-5 shrink-0 text-muted-foreground" />,
} satisfies Record<ToastType, React.ReactNode>;

const toToastType = (type: string | undefined): ToastType =>
  type === "success" || type === "warning" || type === "error" ? type : "info";

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider timeout={4000}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((toast) => {
    const type = toToastType(toast.type);
    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={["down", "right"]}
        className={toastVariants({ type })}
      >
        {toastIcons[type]}
        <Toast.Content className="flex-1">
          <Toast.Title className="text-sm font-medium" />
          <Toast.Description className="text-sm text-muted-foreground empty:hidden" />
        </Toast.Content>
        <Toast.Close
          aria-label="Dismiss"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-4" />
        </Toast.Close>
      </Toast.Root>
    );
  });
}
