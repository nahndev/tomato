"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useDepartments } from "../hooks/use-departments";
import { DepartmentFormDialog } from "./department-form-dialog";
import { DepartmentRow } from "./department-row";

export function DepartmentList() {
  const { departments, isLoading, hasError, add, edit, remove } = useDepartments();
  const query = useSearchValue();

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
        <ul className="flex flex-col gap-2">
          {visibleDepartments.map((department) => (
            <DepartmentRow key={department.id} department={department} onEdit={edit} onDelete={handleDelete} />
          ))}
        </ul>
      </DataState>
    </div>
  );
}
