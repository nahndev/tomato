"use client";

import { AccountMenu } from "@/modules/auth";
import { ThemeSwitcher } from "@/modules/theme";
import type { Theme } from "@tomato/constants";
import type { ReactNode } from "react";
import { getSidebarItemClass } from "../system.utils";

interface SidebarFooterProps {
  theme: Theme;
  children?: ReactNode;
}

export function SidebarFooter({ theme, children }: SidebarFooterProps) {
  return (
    <div className="mt-auto flex flex-col gap-2">
      {children}
      <AccountMenu className={getSidebarItemClass()} />
      <ThemeSwitcher initialTheme={theme} className={getSidebarItemClass()} />
    </div>
  );
}
