"use client";

import { PrimaryLogo } from "@/shared/components/primary-logo";
import { ScrollArea } from "@tomato/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  SYSTEM_NAV_ITEMS,
  type SystemNavGroup,
} from "../system.constants";
import { SidebarNav } from "./sidebar-nav";
import { SidebarNavStore } from "./sidebar-nav-store";
import { SidebarPinStore } from "./sidebar-pin-store";
import { SidebarPins } from "./sidebar-pins";

interface AppSidebarProps {
  items?: readonly SystemNavGroup[];
  homeHref?: string;
  children?: ReactNode;
}

export function AppSidebar({
  items = SYSTEM_NAV_ITEMS,
  homeHref = "/system",
  children,
}: AppSidebarProps) {
  return (
    <aside className="flex h-full w-66 shrink-0 flex-col gap-3 bg-shell py-4">
      <Link
        href={homeHref}
        aria-label="Tomato"
        className="flex h-9 shrink-0 items-center gap-2 px-4"
      >
        <PrimaryLogo />
      </Link>
      <div className="h-4 shrink-0"></div>
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <SidebarPinStore.Provider isPinnable>
          <SidebarNavStore.Provider>
            <div className="flex flex-col gap-4 px-4">
              <SidebarPins />
              <SidebarNav items={items} />
              {children}
            </div>
          </SidebarNavStore.Provider>
        </SidebarPinStore.Provider>
      </ScrollArea>
    </aside>
  );
}
