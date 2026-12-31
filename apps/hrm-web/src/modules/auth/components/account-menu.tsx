"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
  Typography,
} from "@tomato/ui";
import { LogOutIcon, UserIcon } from "lucide-react";
import { useMe } from "../hooks/use-me";
import { logout } from "../services/auth.service";

export function AccountMenu({ className }: { className?: string }) {
  const { account } = useMe();

  async function handleLogout() {
    try {
      await logout();
      window.location.assign("/login");
    } catch {
      toast.error("Could not log out");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account" className={className}>
        <UserIcon className="size-5 shrink-0" strokeWidth={1.75} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {account && (
          <>
            <DropdownMenuLabel>
              <Typography as="p" className="truncate text-xs text-muted-foreground">
                {account.email}
              </Typography>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onSelect={() => void handleLogout()}>
          <LogOutIcon />
          <Typography>Log out</Typography>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
