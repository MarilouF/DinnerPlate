import { NotFoundPage } from "../../components/StatusPage/NotFoundPage";

export default function RecipeNotFound() {
  return (
    <NotFoundPage
      title="Recipe not found"
      message="This recipe may have been deleted, or the link might be wrong."
    />
  );
}
