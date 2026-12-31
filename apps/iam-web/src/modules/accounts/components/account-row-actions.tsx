import type { Account } from "@/modules/auth";
import { AccountRole, AccountStatus } from "@/shared/constants/account.constants";
import {
  Button,
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Typography,
} from "@tomato/ui";
import { EllipsisIcon } from "lucide-react";
import { useState } from "react";
import type { UpdateAccountInput } from "../accounts.types";

interface AccountRowActionsProps {
  account: Account;
  /** Admins cannot disable or demote themselves. */
  isSelf: boolean;
  onUpdate: (input: UpdateAccountInput) => void;
  onCreateLink: () => void;
}

export function AccountRowActions({ account, isSelf, onUpdate, onCreateLink }: AccountRowActionsProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const isActive = account.status === AccountStatus.ACTIVE;
  const isAdmin = account.role === AccountRole.ADMIN;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${account.email}`}>
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onCreateLink}>
            <Typography>Create set-password link</Typography>
          </DropdownMenuItem>
          {!isSelf && (
            <>
              <DropdownMenuItem
                onSelect={() => onUpdate({ role: isAdmin ? AccountRole.MEMBER : AccountRole.ADMIN })}
              >
                <Typography>{isAdmin ? "Remove admin role" : "Make admin"}</Typography>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => (isActive ? setIsConfirming(true) : onUpdate({ status: AccountStatus.ACTIVE }))}
              >
                <Typography>{isActive ? "Disable" : "Enable"}</Typography>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Disable ${account.email}?`}
        description="They are logged out everywhere within 15 minutes and cannot log in until you enable the account again."
        destructive="Disable"
        onDestructive={() => onUpdate({ status: AccountStatus.DISABLED })}
      />
    </>
  );
}
