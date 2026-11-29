import Link from "next/link";
import { SquarePlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export const NewRecipeButton = () => {
  return (
    <Link
      href="/catalog/new"
      className={cn(buttonVariants({ size: "lg" }), "px-4 text-base")}
    >
      New
      <SquarePlus />
    </Link>
  );
};
