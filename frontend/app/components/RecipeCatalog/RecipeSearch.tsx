"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RecipeSearchInput } from "./RecipeSearchInput";
import { SEARCH_PARAM } from "./searchQuery";

const DEBOUNCE_MS = 300;

/** Search field that keeps the query in the URL (?q=), which drives the server-side filtering. */
export const RecipeSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get(SEARCH_PARAM) ?? "");
  const [, startTransition] = useTransition();
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  const updateQuery = (next: string) => {
    setValue(next);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      const query = next.trim();
      if (query) params.set(SEARCH_PARAM, query);
      else params.delete(SEARCH_PARAM);
      const search = params.toString();
      // In a transition, the current results stay on screen until the new ones are ready.
      startTransition(() =>
        router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }),
      );
    }, DEBOUNCE_MS);
  };

  return <RecipeSearchInput value={value} onChange={(event) => updateQuery(event.target.value)} />;
};
