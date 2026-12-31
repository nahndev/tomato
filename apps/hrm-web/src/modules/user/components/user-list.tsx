"use client";

import { useDepartment } from "@/modules/department";
import { Pager } from "@/shared/components/pager";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { useSearch } from "@/shared/hooks/use-search";
import { getApiErrorCode } from "@/shared/lib/api-client";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataState,
  DataTable,
  Input,
  toast,
  Typography,
  type DataTableColumn,
} from "@tomato/ui";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useUsers } from "../hooks/use-users";
import { UserColumn } from "../user.constants";
import type { User } from "../user.types";
import { getUserFullName } from "../user.utils";
import { UserFormDialog } from "./user-form-dialog";

const COLUMNS: DataTableColumn[] = [
  { id: UserColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: UserColumn.EID, label: "EID", size: { width: 1 } },
  { id: UserColumn.EMAIL, label: "EMAIL", size: { width: 3 } },
  { id: UserColumn.TEL, label: "TEL", size: { width: 2 } },
];

function UserCell({ column, user }: { column: DataTableColumn; user: User }) {
  switch (column.id) {
    case UserColumn.EID:
      return <Typography className="truncate text-muted-foreground">{user.eid}</Typography>;
    case UserColumn.EMAIL:
      return <Typography className="truncate text-muted-foreground">{user.email}</Typography>;
    case UserColumn.TEL:
      return <Typography className="truncate text-muted-foreground">{user.tel}</Typography>;
    default:
      return <Typography className="truncate font-medium">{getUserFullName(user)}</Typography>;
  }
}

interface UserListProps {
  departmentId: string;
}

export function UserList({ departmentId }: UserListProps) {
  const { department, error: departmentError } = useDepartment(departmentId);
  const { input, setInput, search, page, setPage } = useSearch();
  const { users, pageCount, isLoading, hasError, add, edit, remove } = useUsers(departmentId, search, page);
  const [editedUser, setEditedUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function openForm(user: User | null) {
    setEditedUser(user);
    setIsFormOpen(true);
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
      if (users.length === 1 && page > 1) setPage(page - 1);
    } catch {
      toast.error("Could not delete the user");
    }
  }

  if (!department)
    return (
      <DataState
        isLoading={!departmentError}
        hasError={Boolean(departmentError)}
        errorMessage={
          getApiErrorCode(departmentError) === ErrorCode.NOT_FOUND
            ? "This department is not in the HRM yet. It appears once it has been synced."
            : "Could not load the department."
        }
      />
    );

  return (
    <section aria-labelledby="users-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Typography as="h1" id="users-heading" className="truncate text-lg font-semibold">
          {department.name}
        </Typography>
        {department.deletedAt && (
          <Badge className="neutral">
            <Typography>Deleted</Typography>
          </Badge>
        )}
        <Input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search by name, email or EID"
          aria-label="Search users"
          className="ml-auto w-full max-w-xs bg-card"
        />
        {!department.deletedAt && (
          <Button onClick={() => openForm(null)}>
            <PlusIcon />
            <Typography>New user</Typography>
          </Button>
        )}
      </div>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={users.length === 0}
        errorMessage="Could not load the users."
        emptyMessage={search ? "No user matches." : "No users yet."}
      >
        <DataTable
          columns={COLUMNS}
          items={users}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(column, user) => <UserCell column={column} user={user} />}
          renderRowLink={(user) => (
            <button
              type="button"
              aria-label={`Edit ${getUserFullName(user)}`}
              onClick={() => openForm(user)}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(user) => (
            <ConfirmDialog
              title={`Delete “${getUserFullName(user)}”?`}
              description="This action cannot be undone."
              destructive="Delete"
              onDestructive={() => void handleDelete(user.id)}
            >
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${getUserFullName(user)}`}
                className="text-muted-foreground"
              >
                <Trash2Icon />
              </Button>
            </ConfirmDialog>
          )}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
      <UserFormDialog
        isOpen={isFormOpen}
        user={editedUser}
        onSubmit={(values) => (editedUser ? edit(editedUser.id, values) : add(values))}
        onClose={() => setIsFormOpen(false)}
      />
    </section>
  );
}
