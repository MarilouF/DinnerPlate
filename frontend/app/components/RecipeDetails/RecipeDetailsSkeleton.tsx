import { Card } from "@/components/ui/card";
import { RecipeBackLink } from "./RecipeBackLink";
import { RecipeDetailsLayout } from "./RecipeDetails";

const Bar = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-md bg-muted ${className}`} />
);

export const RecipeDetailsSkeleton = () => {
  return (
    <RecipeDetailsLayout>
      <div className="flex items-center gap-2">
        <RecipeBackLink />
        <Bar className="h-9 w-48" />
      </div>
      <Card className="p-1">
        <div className="w-full aspect-square animate-pulse rounded-lg bg-muted" />
      </Card>
      <Card className="p-2 gap-2">
        <Bar className="h-4 w-3/4" />
        <Bar className="h-4 w-1/2" />
        <Bar className="h-4 w-2/3" />
      </Card>
      <Card className="p-2 gap-2">
        <Bar className="h-4 w-full" />
        <Bar className="h-4 w-5/6" />
        <Bar className="h-4 w-full" />
        <Bar className="h-4 w-2/3" />
      </Card>
    </RecipeDetailsLayout>
  );
};
