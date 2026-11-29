import { Button } from "@/components/ui/button";
import { RecipeBackLink } from "../RecipeDetails/RecipeBackLink";

type RecipeFormTopBarProps = {
  pending: boolean;
  backHref?: string;
};

export const RecipeFormTopBar = ({ pending, backHref }: RecipeFormTopBarProps) => {
  return (
    <div className="flex items-center justify-between">
      <RecipeBackLink href={backHref} />
      <Button type="submit" size="lg" className="px-4 text-base" disabled={pending}>
        Save
      </Button>
    </div>
  );
};
