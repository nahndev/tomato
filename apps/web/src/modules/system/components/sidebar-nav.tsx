"use client";

import { Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger, Typography } from "@tomato/ui";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useLayoutEffect, type ReactNode } from "react";
import { NAV_ICONS, PIN_LABEL_SEPARATOR, type SystemNavGroup, type SystemNavLink } from "../system.constants";
import { getSidebarItemClass } from "../system.utils";
import { SidebarNavStore } from "./sidebar-nav-store";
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
  const id = useId();
  const hrefs = items.flatMap(({ children }) =>
    children.flatMap((link) => [link, ...(link.children ?? [])]).map(({ href }) => `${basePath}${href}`),
  );
  const register = SidebarNavStore.useSelector((state) => state.register);
  const unregister = SidebarNavStore.useSelector((state) => state.unregister);
  const activeHref = SidebarNavStore.useSelector((state) =>
    [...Object.values(state.links).flat(), ...hrefs]
      .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
      .reduce<string | undefined>((longest, href) => (href.length > (longest?.length ?? -1) ? href : longest), undefined),
  );

  useLayoutEffect(() => register(id, hrefs));
  useLayoutEffect(() => () => unregister(id), [id, unregister]);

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
        {children.map((link) => (
          <SidebarNavLink key={link.href} link={link} basePath={basePath} activeHref={activeHref} />
        ))}
      </div>
    </div>
  ));
}

interface SidebarNavLinkProps {
  link: SystemNavLink;
  basePath: string;
  activeHref?: string;
}

function SidebarNavLink({ link, basePath, activeHref }: SidebarNavLinkProps) {
  const { label, children = [] } = link;
  if (children.length === 0) return <SidebarNavItem link={link} basePath={basePath} activeHref={activeHref} />;

  return (
    <Collapsible className="flex flex-col gap-2">
      <SidebarNavItem link={link} basePath={basePath} activeHref={activeHref}>
        <CollapsibleTrigger asChild>
          <Button
            type="button"
            variant="link"
            size="icon-xs"
            aria-label={`Toggle ${label}`}
            className="group/toggle absolute top-1/2 right-1 size-5 -translate-y-1/2 text-current"
          >
            <ChevronRightIcon className="size-4 transition-transform group-data-[state=open]/toggle:rotate-90" />
          </Button>
        </CollapsibleTrigger>
      </SidebarNavItem>
      <CollapsibleContent className="flex flex-col gap-2 pl-4">
        {children.map((child) => (
          <SidebarNavItem key={child.href} link={child} basePath={basePath} activeHref={activeHref} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

function SidebarNavItem({ link, basePath, activeHref, children }: SidebarNavLinkProps & { children?: ReactNode }) {
  const isPinnable = SidebarPinStore.useSelector((state) => state.isPinnable);
  const labelPrefix = SidebarPinStore.useSelector((state) => state.labelPrefix);
  const { label, icon } = link;
  const href = `${basePath}${link.href}`;
  const isActive = href === activeHref;
  const Icon = NAV_ICONS[icon];

  return (
    <div className="group/nav-item relative">
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        aria-selected={isActive}
        className={cn(getSidebarItemClass(), children && "pr-12")}
      >
        <Icon className="size-5 shrink-0" strokeWidth={1.75} />
        <Typography className="truncate text-sm">{label}</Typography>
      </Link>
      {isPinnable && (
        <SidebarPinButton
          pin={{ icon, label: labelPrefix ? `${labelPrefix}${PIN_LABEL_SEPARATOR}${label}` : label, link: href }}
          className={cn(
            "absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-hover/nav-item:opacity-100 focus-visible:opacity-100",
            children && "right-7",
          )}
        />
      )}
      {children}
    </div>
  );
}
