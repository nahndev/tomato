"use client";

import type { ReactNode } from "react";
import {
  SYSTEM_NAV_ITEMS,
  type SystemNavGroup,
} from "../system.constants";
import { SidebarNav } from "./sidebar-nav";
import { SidebarPins } from "./sidebar-pins";
import { SidebarShell } from "./sidebar-shell";

interface AppSidebarProps {
  items?: readonly SystemNavGroup[];
  homeHref?: string;
  children?: ReactNode;
}

export function AppSidebar({
  items = SYSTEM_NAV_ITEMS,
  homeHref,
  children,
}: AppSidebarProps) {
  return (
    <SidebarShell homeHref={homeHref}>
      <SidebarPins />
      <SidebarNav items={items} />
      {children}
    </SidebarShell>
  );
}
