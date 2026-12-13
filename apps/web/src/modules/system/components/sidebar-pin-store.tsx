"use client";

import { createStoreContext } from "@tomato/store-context";

export const SidebarPinStore = createStoreContext<{ isPinnable: boolean; labelPrefix?: string }>("SidebarPin", {
  defaults: { isPinnable: false },
});
