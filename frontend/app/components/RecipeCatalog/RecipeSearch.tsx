"use client";

import { useEffect, useRef, useState } from "react";
import { RecipeSearchInput } from "./RecipeSearchInput";
import { SEARCH_PARAM } from "./searchQuery";
import { useCatalogParams } from "./useCatalogParams";

const DEBOUNCE_MS = 300;

/** Search field that keeps the query in the URL (?q=), which drives the server-side filtering. */
export const RecipeSearch = () => {
  const { searchParams, updateParams } = useCatalogParams();
  const [value, setValue] = useState(searchParams.get(SEARCH_PARAM) ?? "");
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  const updateQuery = (next: string) => {
    setValue(next);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      const query = next.trim();
      updateParams((params) => {
        if (query) params.set(SEARCH_PARAM, query);
        else params.delete(SEARCH_PARAM);
      });
    }, DEBOUNCE_MS);
  };

  return <RecipeSearchInput value={value} onChange={(event) => updateQuery(event.target.value)} />;
};
