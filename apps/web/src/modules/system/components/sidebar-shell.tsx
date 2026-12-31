"use client";

import { PrimaryLogo } from "@/shared/components/primary-logo";
import { ScrollArea } from "@tomato/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { SidebarNavStore } from "./sidebar-nav-store";
import { SidebarPinStore } from "./sidebar-pin-store";

interface SidebarShellProps {
  homeHref?: string;
  subtitle?: string;
  isPinnable?: boolean;
  pinLabelPrefix?: string;
  children: ReactNode;
}

export function SidebarShell({
  homeHref = "/system",
  subtitle,
  isPinnable = true,
  pinLabelPrefix,
  children,
}: SidebarShellProps) {
  return (
    <aside className="flex h-full w-66 shrink-0 flex-col gap-3 bg-shell py-4">
      <Link
        href={homeHref}
        aria-label={subtitle ? `Tomato ${subtitle}` : "Tomato"}
        className="flex h-9 shrink-0 items-center gap-2 px-4"
      >
        <PrimaryLogo subtitle={subtitle} />
      </Link>
      <div className="h-4 shrink-0"></div>
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <SidebarPinStore.Provider isPinnable={isPinnable} labelPrefix={pinLabelPrefix}>
          <SidebarNavStore.Provider>
            <div className="flex flex-col gap-4 px-4">{children}</div>
          </SidebarNavStore.Provider>
        </SidebarPinStore.Provider>
      </ScrollArea>
    </aside>
  );
}
