"use client";

import { PageLayoutStore } from "./page-layout-provider";
import { SearchBar } from "./search-bar";

export function PageSearchBar() {
  const search = PageLayoutStore.useSelector((state) => state.search);
  const setSearch = PageLayoutStore.useSelector((state) => state.setSearch);

  return <SearchBar value={search} onValueChange={setSearch} />;
}
