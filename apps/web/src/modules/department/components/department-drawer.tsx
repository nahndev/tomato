"use client";

import { AutoSaveIndicator } from "@/shared/components/auto-save-indicator";
import { useAutoSave } from "@/shared/hooks/use-auto-save";
import { Input, Label, toast, Typography } from "@tomato/ui";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@tomato/ui/client";
import { useId, useState } from "react";
import { DEPARTMENT_AUTO_SAVE_DELAY, DEPARTMENT_DRAWER_WIDTH } from "../department.constants";
import { departmentSchema, type DepartmentInput } from "../department.schemas";
import type { Department } from "../department.types";

const SAVE_ERROR_MESSAGE = "Could not save the department";

interface DepartmentDetailFormProps {
  department: Department;
  onSubmit: (input: DepartmentInput) => Promise<void>;
}

function DepartmentDetailForm({ department, onSubmit }: DepartmentDetailFormProps) {
  const nameId = useId();
  const [name, setName] = useState(department.name);

  const parsed = departmentSchema.safeParse({ name });
  const { status } = useAutoSave({
    value: parsed.success ? parsed.data : null,
    delay: DEPARTMENT_AUTO_SAVE_DELAY,
    save: onSubmit,
    onErrorAfterUnmount: () => toast.error(SAVE_ERROR_MESSAGE),
  });

  return (
    <form onSubmit={(event) => event.preventDefault()} className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
        <DrawerTitle><Typography>Edit department</Typography></DrawerTitle>
        <DrawerDescription className="sr-only"><Typography>Department details</Typography></DrawerDescription>
        <div className="grid gap-1.5">
          <Label htmlFor={nameId}><Typography>Name</Typography></Label>
          <Input
            id={nameId}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={!parsed.success}
          />
        </div>
      </div>
      <div
        role="status"
        className="flex h-11 shrink-0 items-center justify-end gap-1.5 border-t border-border px-6 text-sm text-muted-foreground"
      >
        <AutoSaveIndicator
          status={status}
          errorMessage={SAVE_ERROR_MESSAGE}
          invalidMessage={parsed.success ? undefined : "Enter a name of 1 to 100 characters to save"}
        />
      </div>
    </form>
  );
}

interface DepartmentDrawerProps {
  department?: Department;
  onClose: () => void;
  onSubmit: (id: string, input: DepartmentInput) => Promise<void>;
}

export function DepartmentDrawer({ department, onClose, onSubmit }: DepartmentDrawerProps) {
  // Keeps the content rendered during the close animation, once `department` is gone.
  const [content, setContent] = useState(department);
  if (department && department !== content) setContent(department);

  return (
    <Drawer
      name="department"
      defaultWidth={DEPARTMENT_DRAWER_WIDTH}
      open={Boolean(department)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DrawerContent>
        {content && (
          <DepartmentDetailForm
            key={content.id}
            department={content}
            onSubmit={(input) => onSubmit(content.id, input)}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}
