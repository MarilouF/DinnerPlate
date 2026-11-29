import Link from "next/link";
import { Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type EditRecipeLinkProps = {
  recipeId: string;
};

export const EditRecipeLink = ({ recipeId }: EditRecipeLinkProps) => {
  return (
    <Link
      href={`/catalog/${encodeURIComponent(recipeId)}/edit`}
      aria-label="Edit recipe"
      className={buttonVariants({ variant: "ghost", size: "icon" })}
    >
      <Pencil className="size-6" />
    </Link>
  );
};
