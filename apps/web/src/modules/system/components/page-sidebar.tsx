"use client";

import { ScrollArea } from "@tomato/ui";
import type { ReactNode } from "react";
import type { SystemNavGroup } from "../system.constants";
import { SidebarNav } from "./sidebar-nav";
import { SidebarNavStore } from "./sidebar-nav-store";
import { SidebarPinStore } from "./sidebar-pin-store";

interface PageSidebarProps {
  items?: readonly SystemNavGroup[];
  basePath?: string;
  pinLabelPrefix?: string;
  children?: ReactNode;
}

export function PageSidebar({ items, basePath, pinLabelPrefix, children }: PageSidebarProps) {
  return (
    <aside className="-ml-4 flex w-66 shrink-0 flex-col gap-3 border-r border-border py-4">
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <SidebarNavStore.Provider>
          <div className="flex flex-col gap-4 pr-4">
            {items && (
              <SidebarPinStore.Provider isPinnable={pinLabelPrefix !== undefined} labelPrefix={pinLabelPrefix}>
                <SidebarNav items={items} basePath={basePath} />
              </SidebarPinStore.Provider>
            )}
            {children}
          </div>
        </SidebarNavStore.Provider>
      </ScrollArea>
    </aside>
  );
}
