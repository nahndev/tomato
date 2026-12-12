"use client";

import { ScrollArea } from "@tomato/ui";
import type { ReactNode } from "react";
import type { SystemNavGroup } from "../system.constants";
import { SidebarNav } from "./sidebar-nav";

interface PageSidebarProps {
  items?: readonly SystemNavGroup[];
  basePath?: string;
  children?: ReactNode;
}

export function PageSidebar({ items, basePath, children }: PageSidebarProps) {
  return (
    <aside className="-ml-4 flex w-66 shrink-0 flex-col gap-3 border-r border-border py-4">
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <div className="flex flex-col gap-4 pr-4">
          {items && <SidebarNav items={items} basePath={basePath} />}
          {children}
        </div>
      </ScrollArea>
    </aside>
  );
}
