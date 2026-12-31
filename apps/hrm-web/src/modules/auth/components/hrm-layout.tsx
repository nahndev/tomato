"use client";

import { BrandMark } from "@/shared/components/brand-mark";
import { Typography } from "@tomato/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMe } from "../hooks/use-me";
import { LogoutButton } from "./logout-button";

export function HrmLayout({ children }: { children: ReactNode }) {
  const { account } = useMe();

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
          <Link href="/" className="flex items-center gap-2 rounded-md font-semibold focus-ring">
            <BrandMark size={28} />
            <Typography>Tomato HRM</Typography>
          </Link>
          <Typography className="ml-auto truncate text-sm text-muted-foreground">{account?.email}</Typography>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-8">{children}</main>
    </div>
  );
}
