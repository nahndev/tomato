"use client";

import { cn, Typography } from "@tomato/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SystemNavLink } from "../system.constants";

interface PageNavigationProps {
  items: readonly Pick<SystemNavLink, "label" | "href">[];
  basePath?: string;
}

export function PageNavigation({ items, basePath = "" }: PageNavigationProps) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2">
      {items.map(({ label, href: path }) => {
        const href = `${basePath}${path}`;
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-8 items-center rounded-md border border-border bg-card px-3 font-medium text-foreground motion-base focus-ring",
              "not-aria-[current=page]:hover:bg-muted",
              "aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground",
            )}
          >
            <Typography className="truncate text-sm">{label}</Typography>
          </Link>
        );
      })}
    </nav>
  );
}
