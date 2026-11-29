import { RecipeBackLink } from "./RecipeBackLink";

type RecipeDetailsHeaderProps = {
  name: string;
};

export const RecipeDetailsHeader = ({ name }: RecipeDetailsHeaderProps) => {
  return (
    <div className="flex items-center gap-2">
      <RecipeBackLink />
      <h1 className="text-3xl">{name}</h1>
    </div>
  );
};
