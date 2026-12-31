"use client";

import { AccountMenu } from "@/modules/auth";
import { buttonVariants, Input, Typography } from "@tomato/ui";
import { SearchIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageSearch {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

interface PageLayoutProps {
  title: string;
  description: string;
  search?: PageSearch;
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageLayout({ title, description, search, actions, children }: PageLayoutProps) {
  return (
    <div className="flex w-full flex-1 flex-col gap-6 rounded-surface border border-border bg-canvas px-8 py-6 shadow-card">
      <header className="grid grid-cols-[1fr_minmax(0,20rem)_1fr] items-start gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Typography as="h1" className="truncate text-xl font-medium">
            {title}
          </Typography>
          <Typography as="p" className="truncate text-xs text-muted-foreground">
            {description}
          </Typography>
        </div>
        <div>
          {search && (
            <div className="relative w-full max-w-xs">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
              />
              <Input
                type="search"
                value={search.value}
                onChange={(event) => search.onChange(event.target.value)}
                placeholder={search.placeholder}
                aria-label="Search"
                className="border-transparent bg-card pl-10 shadow-card"
              />
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2">
          {actions}
          <AccountMenu className={buttonVariants({ variant: "ghost", size: "icon" })} />
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
    </div>
  );
}
