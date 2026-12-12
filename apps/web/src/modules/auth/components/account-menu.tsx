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
  Typography,
} from "@tomato/ui";
import { LogOutIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "../hooks/use-session";

interface AccountMenuProps {
  isIconOnly?: boolean;
  className?: string;
}

export function AccountMenu({ isIconOnly, className }: AccountMenuProps) {
  const router = useRouter();
  const { user, logout } = useSession();

  async function handleLogout() {
    await logout();
    router.replace("/login");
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
        <DropdownMenuItem onSelect={() => void handleLogout()}>
          <LogOutIcon />
          <Typography>Log out</Typography>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
