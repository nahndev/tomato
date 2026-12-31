"use client";

import { useDepartment } from "@/modules/department";
import { PageLayout } from "@/modules/system";
import { Pager } from "@/shared/components/pager";
import { useSearch } from "@/shared/hooks/use-search";
import {
  Button,
  ConfirmDialog,
  DataState,
  DataTable,
  toast,
  Typography,
  type DataTableColumn,
} from "@tomato/ui";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useUsers } from "../hooks/use-users";
import { UserColumn } from "../user.constants";
import type { User } from "../user.types";
import { getUserFullName, getUserJobNames } from "../user.utils";
import { UserFormDialog } from "./user-form-dialog";

const COLUMNS: DataTableColumn[] = [
  { id: UserColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: UserColumn.EID, label: "EID", size: { width: 1 } },
  { id: UserColumn.JOBS, label: "JOBS", size: { width: 2 } },
  { id: UserColumn.EMAIL, label: "EMAIL", size: { width: 3 } },
  { id: UserColumn.TEL, label: "TEL", size: { width: 2 } },
];

function UserCell({ column, user }: { column: DataTableColumn; user: User }) {
  switch (column.id) {
    case UserColumn.EID:
      return <Typography className="truncate text-muted-foreground">{user.eid}</Typography>;
    case UserColumn.JOBS:
      return <Typography className="truncate text-muted-foreground">{getUserJobNames(user)}</Typography>;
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
  const { department } = useDepartment(departmentId);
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

  return (
    <PageLayout
      title="Users"
      description="Members of this department"
      search={{ value: input, onChange: setInput, placeholder: "Search by name, email or EID" }}
      actions={
        department && !department.deletedAt && (
          <Button onClick={() => openForm(null)}>
            <PlusIcon />
            <Typography>New user</Typography>
          </Button>
        )
      }
    >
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
            <Link
              href={`/departments/${departmentId}/users/${user.id}`}
              aria-label={getUserFullName(user)}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(user) => (
            <>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Edit ${getUserFullName(user)}`}
                className="text-muted-foreground"
                onClick={() => openForm(user)}
              >
                <PencilIcon />
              </Button>
              <ConfirmDialog
                title={`Delete “${getUserFullName(user)}”?`}
                description="Their certifications and history are deleted too. This action cannot be undone."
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
            </>
          )}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
      <UserFormDialog
        isOpen={isFormOpen}
        departmentId={departmentId}
        user={editedUser}
        onSubmit={(values) => (editedUser ? edit(editedUser.id, values) : add(values))}
        onClose={() => setIsFormOpen(false)}
      />
    </PageLayout>
  );
}
