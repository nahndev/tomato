"use client";

import { useEffect, useState } from "react";

const SEARCH_DELAY_MS = 300;

/** For a list searched and paginated by the api: a new search waits for the typing to stop, and goes back to the first page. */
export function usePagedSearch(input: string) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [input]);

  return { search, page, setPage };
}
