"use client";

import { getUserFullName } from "@/modules/user";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  cn,
  toast,
  Typography,
} from "@tomato/ui";
import { CircleUserIcon, LogOutIcon, UserIcon } from "lucide-react";
import { ACCOUNT_URL } from "../auth.constants";
import { useSession } from "../hooks/use-session";
import { logout } from "../services/auth.service";

interface AccountMenuProps {
  isIconOnly?: boolean;
  className?: string;
}

export function AccountMenu({ isIconOnly, className }: AccountMenuProps) {
  const { user } = useSession();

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
      <DropdownMenuTrigger className={className}>
        <UserIcon className="size-5 shrink-0" strokeWidth={1.75} />
        <Typography className={cn("truncate text-sm", isIconOnly && "sr-only")}>
          {user ? getUserFullName(user) : "Account"}
        </Typography>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-56">
        {user && (
          <>
            <DropdownMenuLabel>
              <Typography as="p" className="truncate text-sm font-medium">
                {getUserFullName(user)}
              </Typography>
              <Typography as="p" className="truncate text-xs text-muted-foreground">
                {user.email}
              </Typography>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild>
          <a href={ACCOUNT_URL} target="_blank" rel="noreferrer">
            <CircleUserIcon />
            <Typography>Manage account</Typography>
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void handleLogout()}>
          <LogOutIcon />
          <Typography>Log out</Typography>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
