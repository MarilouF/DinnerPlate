import { CookingPot } from "lucide-react";
import { StatusPage } from "./StatusPage";

type NotFoundPageProps = { title?: string; message?: string };

export const NotFoundPage = ({
  title = "Page not found",
  message = "This page isn't on the menu. It may have moved, or the link might be wrong.",
}: NotFoundPageProps) => {
  return <StatusPage icon={CookingPot} tone="neutral" title={title} message={message} />;
};
