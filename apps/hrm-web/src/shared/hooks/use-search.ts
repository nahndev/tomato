"use client";

import { useEffect, useState } from "react";

const SEARCH_DELAY_MS = 300;

/** State of a searchable, paginated list: a new search goes back to the first page. */
export function useSearch() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [input]);

  return { input, setInput, search, page, setPage };
}
