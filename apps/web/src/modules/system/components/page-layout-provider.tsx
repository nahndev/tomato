"use client";

import { createStoreContext } from "@tomato/store-context";

export const PageLayoutStore = createStoreContext<object, { search: string; setSearch: (search: string) => void }>(
  "PageLayout",
  { defaults: {}, initState: (set) => ({ search: "", setSearch: (search) => set({ search }) }) },
);
