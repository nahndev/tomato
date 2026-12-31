"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import { useDepartments } from "../hooks/use-departments";
import { DepartmentDrawer } from "./department-drawer";
import { DepartmentFormDialog } from "./department-form-dialog";
import { DepartmentTable } from "./department-table";

export function DepartmentList() {
  const { departments, isLoading, hasError, add, edit, remove } = useDepartments();
  const query = useSearchValue();
  const [openDepartmentId, setOpenDepartmentId] = useQueryState("department", { history: "push" });

  const visibleDepartments = departments.filter((department) =>
    department.name.toLowerCase().includes(query.toLowerCase()),
  );

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the department");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <DepartmentFormDialog onSubmit={add}>
          <Button>
            <PlusIcon className="size-4" strokeWidth={2} />
            <Typography>New department</Typography>
          </Button>
        </DepartmentFormDialog>
      </PageActionPortal>

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleDepartments.length === 0}
        errorMessage="Could not load the departments."
        emptyMessage={departments.length === 0 ? "No departments yet." : "No department matches."}
      >
        <DepartmentTable
          departments={visibleDepartments}
          onEdit={(id) => void setOpenDepartmentId(id)}
          onDelete={handleDelete}
        />
      </DataState>
      <DepartmentDrawer
        department={departments.find(({ id, deletedAt }) => id === openDepartmentId && !deletedAt)}
        onClose={() => void setOpenDepartmentId(null)}
        onSubmit={edit}
      />
    </div>
  );
}
