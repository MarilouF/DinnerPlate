"use client";

import { useFormStatus } from "react-dom";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";

export const DeleteSubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      className="bg-destructive text-base text-primary-foreground hover:bg-destructive/90"
      disabled={pending}
    >
      {pending ? "Deleting..." : "Delete"}
      <Trash />
    </Button>
  );
};
