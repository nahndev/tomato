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
import { ClientType } from "../clients.constants";
import type { Client } from "../clients.types";

interface ClientRowActionsProps {
  client: Client;
  onConnect: () => void;
  onEdit: () => void;
  onRenewSecret: () => void;
  onDelete: () => void;
}

export function ClientRowActions({ client, onConnect, onEdit, onRenewSecret, onDelete }: ClientRowActionsProps) {
  const [isRenewing, setIsRenewing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${client.name}`}>
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onConnect}>
            <Typography>Connection details</Typography>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onEdit}>
            <Typography>Edit</Typography>
          </DropdownMenuItem>
          {client.type === ClientType.CONFIDENTIAL && (
            <DropdownMenuItem onSelect={() => setIsRenewing(true)}>
              <Typography>New secret</Typography>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setIsDeleting(true)}>
            <Typography>Delete</Typography>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isRenewing}
        onOpenChange={setIsRenewing}
        title={`Replace the secret of ${client.name}?`}
        description="The current secret stops working at once: nobody can log in to the app until it has the new one."
        destructive="Replace"
        onDestructive={onRenewSecret}
      />
      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title={`Delete ${client.name}?`}
        description="Nobody can log in to this app through IAM any more. This cannot be undone."
        destructive="Delete"
        onDestructive={onDelete}
      />
    </>
  );
}
