"use client";

import { Typography } from "@tomato/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ICONS, type NavIcon } from "../system.constants";
import { getSidebarItemClass } from "../system.utils";

interface SidebarNavItem {
  label: string;
  href: string;
  icon: NavIcon;
  /** Other pages of the item: every path under this one. */
  activePrefix?: string;
}

interface SidebarNavProps {
  label: string;
  items: readonly SidebarNavItem[];
}

export function SidebarNav({ label: groupLabel, items }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={groupLabel} className="flex flex-col gap-2 pl-2">
      <Typography className="truncate px-2 text-xs font-medium text-muted-foreground">{groupLabel}</Typography>
      <div className="flex flex-col gap-2 pl-2">
        {items.map(({ label, href, icon, activePrefix }) => {
          const isActive = pathname === href || Boolean(activePrefix && pathname.startsWith(activePrefix));
          const Icon = NAV_ICONS[icon];

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              aria-selected={isActive}
              className={getSidebarItemClass()}
            >
              <Icon className="size-5 shrink-0" strokeWidth={1.75} />
              <Typography className="truncate text-sm">{label}</Typography>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
