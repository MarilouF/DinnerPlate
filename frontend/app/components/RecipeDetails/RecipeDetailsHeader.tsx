import { RecipeBackLink } from "./RecipeBackLink";
import { DeleteRecipeButton } from "./DeleteRecipeButton";
import { EditRecipeLink } from "./EditRecipeLink";

type RecipeDetailsHeaderProps = {
  recipeId: string;
  name: string;
};

export const RecipeDetailsHeader = ({ recipeId, name }: RecipeDetailsHeaderProps) => {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <RecipeBackLink />
        <h1 className="text-3xl">{name}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <EditRecipeLink recipeId={recipeId} />
        <DeleteRecipeButton recipeId={recipeId} recipeName={name} />
      </div>
    </div>
  );
};
