import { Card } from "@/components/ui/card";
import { RecipeCatalogGrid } from "./RecipeCatalogGrid";

export const RecipeCatalogSkeleton = () => {
  return (
    <>
      <div className="h-6 w-24 animate-pulse rounded-md bg-muted" />
      <RecipeCatalogGrid>
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="p-1 gap-1">
            <div className="h-[2lh] text-base flex items-center">
              <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="w-full aspect-square animate-pulse rounded-lg bg-muted" />
            <div className="h-8 w-full animate-pulse rounded-full bg-muted" />
          </Card>
        ))}
      </RecipeCatalogGrid>
    </>
  );
};
