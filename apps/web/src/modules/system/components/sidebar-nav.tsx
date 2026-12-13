"use client";

import { cn, Typography } from "@tomato/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ICONS, PIN_LABEL_SEPARATOR, type SystemNavGroup } from "../system.constants";
import { getSidebarItemClass } from "../system.utils";
import { SidebarPinButton } from "./sidebar-pin-button";
import { SidebarPinStore } from "./sidebar-pin-store";

interface SidebarNavProps {
  items: readonly SystemNavGroup[];
  basePath?: string;
}

export function SidebarNav({ items, basePath = "" }: SidebarNavProps) {
  return (
    <nav className="flex flex-col gap-4">
      <SidebarNavItems items={items} basePath={basePath} />
    </nav>
  );
}

function SidebarNavItems({ items, basePath }: Required<SidebarNavProps>) {
  const pathname = usePathname();
  const isPinnable = SidebarPinStore.useSelector((state) => state.isPinnable);
  const labelPrefix = SidebarPinStore.useSelector((state) => state.labelPrefix);

  return items.map(({ label: groupLabel, href: groupPath, children }) => (
    <div key={groupLabel} className="flex flex-col gap-2 pl-2">
      {groupPath ? (
        <Link
          href={`${basePath}${groupPath}`}
          aria-current={pathname === `${basePath}${groupPath}` ? "page" : undefined}
          className={cn("truncate px-2 text-xs font-medium text-muted-foreground", "hover:text-foreground aria-[current=page]:text-foreground")}
        >
          {groupLabel}
        </Link>
      ) : (
        <Typography className="truncate px-2 text-xs font-medium text-muted-foreground">{groupLabel}</Typography>
      )}
      <div className="flex flex-col gap-2 pl-2">
        {children.map(({ label, href: path, icon }) => {
          const href = `${basePath}${path}`;
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          const Icon = NAV_ICONS[icon];
          const link = (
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
          if (!isPinnable) return link;

          return (
            <div key={href} className="group/nav-item relative">
              {link}
              <SidebarPinButton
                pin={{ icon, label: labelPrefix ? `${labelPrefix}${PIN_LABEL_SEPARATOR}${label}` : label, link: href }}
                className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-hover/nav-item:opacity-100 focus-visible:opacity-100"
              />
            </div>
          );
        })}
      </div>
    </div>
  ));
}
