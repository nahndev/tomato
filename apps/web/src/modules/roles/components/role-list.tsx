"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import { useRoles } from "../hooks/use-roles";
import { RoleDrawer } from "./role-drawer";
import { RoleFormDialog } from "./role-form-dialog";
import { RoleRow } from "./role-row";

export function RoleList({ departmentId }: { departmentId: string }) {
  const { roles, isLoading, hasError, add, edit, remove } =
    useRoles(departmentId);
  const query = useSearchValue();
  const [openRoleId, setOpenRoleId] = useQueryState("role", {
    history: "push",
  });

  const normalizedQuery = query.toLowerCase();
  const visibleRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(normalizedQuery),
  );

  async function handleDelete(id: string) {
    try {
      await remove(id);
      void setOpenRoleId(null);
    } catch {
      toast.error("Could not delete the role");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <RoleFormDialog onSubmit={add}>
          <Button>
            <PlusIcon className="size-4" strokeWidth={2} />
            <Typography>New role</Typography>
          </Button>
        </RoleFormDialog>
      </PageActionPortal>

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleRoles.length === 0}
        errorMessage="Could not load the roles."
        emptyMessage={roles.length === 0 ? "No roles yet." : "No role matches."}
      >
        <ul className="flex flex-col gap-2">
          {visibleRoles.map((role) => (
            <RoleRow
              key={role.id}
              role={role}
              onOpen={(id) => void setOpenRoleId(id)}
            />
          ))}
        </ul>
      </DataState>
      <RoleDrawer
        departmentId={departmentId}
        roleId={openRoleId}
        onClose={() => void setOpenRoleId(null)}
        onSubmit={edit}
        onDelete={handleDelete}
      />
    </div>
  );
}
