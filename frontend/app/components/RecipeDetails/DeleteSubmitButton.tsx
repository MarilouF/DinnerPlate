"use client";

import { useFormStatus } from "react-dom";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";

export const DeleteSubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full text-base" disabled={pending}>
      {pending ? "Deleting..." : "Delete"}
      <Trash />
    </Button>
  );
};
