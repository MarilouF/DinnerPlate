import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type RecipeBackLinkProps = {
  href?: string;
};

export const RecipeBackLink = ({ href = "/catalog" }: RecipeBackLinkProps) => {
  return (
    <Link
      href={href}
      aria-label="Back"
      className={buttonVariants({ variant: "ghost", size: "icon" })}
    >
      <ArrowLeft className="size-6" />
    </Link>
  );
};
