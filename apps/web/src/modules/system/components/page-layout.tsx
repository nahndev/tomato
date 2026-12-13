"use client";

import { AccountMenu } from "@/modules/auth";
import { ThemeSwitcher } from "@/modules/theme";
import { Button, buttonVariants, Typography } from "@tomato/ui";
import { SettingsIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PAGE_ACTIONS_ID } from "../system.constants";
import { PageLayoutStore } from "./page-layout-provider";
import { PageSearchBar } from "./page-search-bar";

interface PageLayoutProps {
  title: string;
  description: string;
  search?: boolean;
  navigation?: ReactNode;
  children?: ReactNode;
}

export function PageLayout({
  title,
  description,
  search,
  navigation,
  children,
}: PageLayoutProps) {
  const iconButtonClass = buttonVariants({ variant: "ghost", size: "icon" });

  return (
    <PageLayoutStore.Provider>
      <div className="flex w-full flex-1 flex-col gap-6 rounded-surface border border-border bg-canvas px-8 py-6 shadow-card">
        <header className="grid grid-cols-[1fr_minmax(0,20rem)_1fr] items-start gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <Typography as="h1" className="truncate text-xl font-medium">
              {title}
            </Typography>
            <Typography
              as="p"
              className="truncate text-xs text-muted-foreground"
            >
              {description}
            </Typography>
          </div>
          <div>{search && <PageSearchBar />}</div>
          <div className="flex items-center justify-end gap-2">
            <div id={PAGE_ACTIONS_ID} className="flex items-center gap-2" />
            <ThemeSwitcher isIconOnly className={iconButtonClass} />
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Settings"
              title="Settings"
            >
              <Link href="/system/settings">
                <SettingsIcon className="size-5" strokeWidth={1.75} />
              </Link>
            </Button>
            <AccountMenu isIconOnly className={iconButtonClass} />
          </div>
        </header>
        {navigation}
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </PageLayoutStore.Provider>
  );
}
