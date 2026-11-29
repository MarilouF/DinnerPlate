import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const RecipeBackLink = () => {
  return (
    <Link
      href="/catalog"
      aria-label="Back to catalog"
      className={buttonVariants({ variant: "ghost", size: "icon" })}
    >
      <ArrowLeft className="size-6" />
    </Link>
  );
};
