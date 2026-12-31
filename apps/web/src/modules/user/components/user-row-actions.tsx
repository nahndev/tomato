import { Button, ConfirmDialog } from "@tomato/ui";
import { PencilIcon, Trash2Icon } from "lucide-react";
import type { UserDetailInput } from "../user.schemas";
import type { User } from "../user.types";
import { UserFormDialog } from "./user-form-dialog";

interface UserRowActionsProps {
  user: User;
  onEdit: (id: string, input: Partial<UserDetailInput>) => Promise<void>;
  onDelete: (id: string) => void;
}

export function UserRowActions({ user, onEdit, onDelete }: UserRowActionsProps) {
  return (
    <>
      <UserFormDialog user={user} onSubmit={(input) => onEdit(user.id, input)}>
        <Button variant="ghost" size="icon-xs" aria-label={`Edit ${user.name}`} className="text-muted-foreground">
          <PencilIcon />
        </Button>
      </UserFormDialog>
      <ConfirmDialog
        title={`Delete “${user.name}”?`}
        description="Their certifications are deleted too. This action cannot be undone."
        destructive="Delete"
        onDestructive={() => onDelete(user.id)}
      >
        <Button variant="ghost" size="icon-xs" aria-label={`Delete ${user.name}`} className="text-muted-foreground">
          <Trash2Icon />
        </Button>
      </ConfirmDialog>
    </>
  );
}
