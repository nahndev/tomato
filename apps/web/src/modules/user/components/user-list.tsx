"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Avatar } from "@tomato/storage-ui";
import { Button, DataState, DataTable, Input, toast, Typography, type DataTableColumn } from "@tomato/ui";
import { PlusIcon, SearchIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { useUsers } from "../hooks/use-users";
import { DEFAULT_USER_EMAIL_DOMAIN, UserColumn } from "../user.constants";
import type { User } from "../user.types";
import { getUserFullName, getUserInitials } from "../user.utils";
import { UserDrawer } from "./user-drawer";
import { UserRowActions } from "./user-row-actions";

const createDefaultUser = () => ({
  name: "New user",
  // Emails are unique across all users.
  email: `user-${Math.random().toString(36).slice(2, 10)}@${DEFAULT_USER_EMAIL_DOMAIN}`,
});

const COLUMNS: DataTableColumn[] = [
  { id: UserColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: UserColumn.EMAIL, label: "EMAIL", size: { width: 3 } },
  { id: UserColumn.TEL, label: "TEL", size: { width: 2 } },
  { id: UserColumn.ROLES, label: "ROLES", size: { width: 2 } },
  { id: UserColumn.JOBS, label: "JOBS", size: { width: 2 } },
];

interface UserListCellProps {
  column: DataTableColumn;
  user: User;
  roleId?: string;
}

function UserListCell({ column, user, roleId }: UserListCellProps) {
  if (column.id === UserColumn.EMAIL)
    return <Typography className="truncate text-muted-foreground">{user.email}</Typography>;
  if (column.id === UserColumn.TEL)
    return <Typography className="truncate text-muted-foreground">{user.tel}</Typography>;
  if (column.id === UserColumn.ROLES)
    return (
      <Typography className="truncate text-muted-foreground">
        {user.roles.map(({ role }) => role.name).join(", ")}
      </Typography>
    );

  if (column.id === UserColumn.JOBS)
    return (
      <Typography className="truncate text-muted-foreground">
        {user.jobs.map(({ job }) => job.name).join(", ")}
      </Typography>
    );

  const fullName = getUserFullName(user);
  const ringRole = user.roles.find((role) => role.roleId === roleId) ?? user.roles[0];
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="flex w-fit shrink-0 rounded-full border-2 border-transparent p-0.5"
        style={{ borderColor: ringRole?.role.color }}
      >
        <Avatar uuid={user.avatarFileId} alt={fullName}>
          {getUserInitials(user)}
        </Avatar>
      </span>
      <Typography className="truncate font-medium">{fullName}</Typography>
    </div>
  );
}

interface UserListProps {
  departmentId: string;
  roleId?: string;
}

export function UserList({ departmentId, roleId }: UserListProps) {
  const { users, isLoading, hasError, add, edit, uploadAvatar, remove } = useUsers(departmentId, roleId);
  const pageQuery = useSearchValue();
  const [roleQuery, setRoleQuery] = useState("");
  const query = roleId ? roleQuery : pageQuery;
  const [isCreating, setIsCreating] = useState(false);
  const [openUserId, setOpenUserId] = useQueryState("user", { history: "push" });

  async function handleCreate() {
    setIsCreating(true);
    try {
      const user = await add(createDefaultUser());
      void setOpenUserId(user.id);
    } catch {
      toast.error("Could not create the user");
    } finally {
      setIsCreating(false);
    }
  }

  const normalizedQuery = query.toLowerCase();
  const visibleUsers = users.filter(
    (user) => user.name.toLowerCase().includes(normalizedQuery) || user.email.includes(normalizedQuery),
  );

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the user");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      {roleId ? (
        <div className="relative w-full max-w-xs">
          <SearchIcon
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <Input
            type="search"
            value={roleQuery}
            onChange={(event) => setRoleQuery(event.target.value)}
            placeholder="Search..."
            aria-label="Search users"
            className="border-transparent bg-card pl-10 shadow-card"
          />
        </div>
      ) : (
        <PageActionPortal>
          <Button onClick={handleCreate} disabled={isCreating}>
            <PlusIcon className="size-4" strokeWidth={2} />
            <Typography>New user</Typography>
          </Button>
        </PageActionPortal>
      )}

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleUsers.length === 0}
        errorMessage="Could not load the users."
        emptyMessage={users.length === 0 ? "No users yet." : "No user matches."}
      >
        <DataTable
          columns={COLUMNS}
          items={visibleUsers}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(column, user) => <UserListCell column={column} user={user} roleId={roleId} />}
          renderRowLink={(user) => (
            <button
              type="button"
              aria-label={getUserFullName(user)}
              onClick={() => void setOpenUserId(user.id)}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(user) => <UserRowActions user={user} onEdit={edit} onDelete={handleDelete} />}
        />
      </DataState>
      <UserDrawer
        departmentId={departmentId}
        userId={openUserId}
        onClose={() => void setOpenUserId(null)}
        onSubmit={edit}
        onUploadAvatar={uploadAvatar}
      />
    </div>
  );
}
