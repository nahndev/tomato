"use client";

import { PageLayoutStore } from "../components/page-layout-provider";

export function useSearchValue() {
  return PageLayoutStore.useSelector((state) => state.search);
}
