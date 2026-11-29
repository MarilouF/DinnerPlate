"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * The catalog's URL params (search + filters), which drive the server-side results.
 * `updateParams` edits a copy of the latest params and replaces the URL in a
 * transition, so the current results stay visible until the new ones are ready.
 */
export const useCatalogParams = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    // Read the live URL rather than the render's snapshot: a debounced search may
    // fire after a pill changed the params.
    const params = new URLSearchParams(window.location.search);
    mutate(params);
    const search = params.toString();
    startTransition(() =>
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }),
    );
  };

  return { searchParams, updateParams, isPending };
};
