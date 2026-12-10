import Link from "next/link";
import { Bookmark } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/** Header/nav entry to the Saved Recipes page. */
export const SavedLink = () => {
  return (
    <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "lg" })}>
      Saved
      <Bookmark />
    </Link>
  );
};