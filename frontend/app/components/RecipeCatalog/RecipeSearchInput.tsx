import { Search } from "lucide-react";
import { cn } from "cn";

type RecipeSearchInputProps = React.ComponentProps<"input">;

/** The search field's look (Figma "Input" 79:869), shared by the live input and its fallback. */
export const RecipeSearchInput = ({ className, ...props }: RecipeSearchInputProps) => {
  return (
    <label className="flex w-full items-center gap-2 rounded-sm bg-card px-1 py-2 focus-within:ring-3 focus-within:ring-ring/50">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <input
        type="search"
        aria-label="Search recipes"
        placeholder="Search for a recipe or an ingredient..."
        className={cn(
          "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      />
    </label>
  );
};
