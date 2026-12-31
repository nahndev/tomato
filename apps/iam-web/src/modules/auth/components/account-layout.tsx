"use client";

import { BrandMark } from "@/shared/components/brand-mark";
import { AccountRole } from "@/shared/constants/account.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { startLogin } from "@/shared/lib/login-url";
import { Button, cn, Spinner, Typography } from "@tomato/ui";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { useMe } from "../hooks/use-me";
import { LogoutButton } from "./logout-button";

const ACCOUNT_LINK = { href: "/account", label: "My account" };
const ADMIN_LINKS = [
  { href: "/admin/accounts", label: "Accounts" },
  { href: "/admin/clients", label: "Clients" },
];

export function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { account, error } = useMe();
  // A refused login comes back with `error`: starting another one would loop.
  const isLoginRefused = searchParams.has("error");
  const isLoggedOut = getApiErrorCode(error) === ErrorCode.UNAUTHORIZED;
  const isReturning = searchParams.has("iss");

  useEffect(() => {
    if (isLoggedOut && !isLoginRefused) startLogin();
  }, [isLoggedOut, isLoginRefused]);

  // The login adds its own parameters to the URL.
  useEffect(() => {
    if (account && isReturning) router.replace(pathname);
  }, [account, isReturning, pathname, router]);

  if (!account) {
    const hasFailed = isLoggedOut ? isLoginRefused : Boolean(error);
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas text-foreground">
        {hasFailed ? (
          <>
            <Typography as="p">Could not open your account.</Typography>
            <Button onClick={startLogin}>
              <Typography>Log in again</Typography>
            </Button>
          </>
        ) : (
          <Spinner />
        )}
      </main>
    );
  }

  const links = account.role === AccountRole.ADMIN ? [ACCOUNT_LINK, ...ADMIN_LINKS] : [ACCOUNT_LINK];

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
          <BrandMark size={28} />
          <nav className="flex gap-1">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium focus-ring hover:bg-hover",
                  pathname === href ? "bg-selected" : "text-muted-foreground",
                )}
              >
                <Typography>{label}</Typography>
              </Link>
            ))}
          </nav>
          <Typography className="ml-auto truncate text-sm text-muted-foreground">{account.email}</Typography>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-8">{children}</main>
    </div>
  );
}
