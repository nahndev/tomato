"use client";

import { createStoreContext } from "@tomato/store-context";

interface SidebarNavState {
  links: Record<string, readonly string[]>;
  register: (id: string, hrefs: readonly string[]) => void;
  unregister: (id: string) => void;
}

export const SidebarNavStore = createStoreContext<object, SidebarNavState>("SidebarNav", {
  initState: (set, get) => ({
    links: {},
    register: (id, hrefs) => {
      if (get().links[id]?.join() === hrefs.join()) return;
      set((state) => ({ links: { ...state.links, [id]: hrefs } }));
    },
    unregister: (id) =>
      set((state) => ({ links: Object.fromEntries(Object.entries(state.links).filter(([key]) => key !== id)) })),
  }),
});
