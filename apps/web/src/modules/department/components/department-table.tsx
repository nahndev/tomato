import { Button, cn, ConfirmDialog, DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import { useTimeAgo } from "@tomato/use-relative-time";
import { IdCardIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { DepartmentColumn } from "../department.constants";
import type { Department } from "../department.types";
import { getDepartmentHref, getHrmHref } from "../department.utils";

const COLUMNS: DataTableColumn[] = [
  { id: DepartmentColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: DepartmentColumn.UPDATED, label: "UPDATED", size: { width: 1 } },
];

function DepartmentUpdatedAgo({ department }: { department: Department }) {
  const date = department.deletedAt ?? department.updatedAt;
  const ago = useTimeAgo(date);

  return (
    <time dateTime={date} className={cn("text-muted-foreground", department.deletedAt && "opacity-50")}>
      {department.deletedAt ? `Deleted ${ago}` : ago}
    </time>
  );
}

function DepartmentCell({ column, department }: { column: DataTableColumn; department: Department }) {
  if (column.id === DepartmentColumn.UPDATED) return <DepartmentUpdatedAgo department={department} />;
  return (
    <Typography className={cn("truncate font-medium", department.deletedAt && "opacity-50")}>
      {department.name}
    </Typography>
  );
}

interface DepartmentTableProps {
  departments: Department[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function DepartmentTable({ departments, onEdit, onDelete }: DepartmentTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      items={departments}
      renderHeader={(column) => <Typography>{column.label}</Typography>}
      renderCell={(column, department) => <DepartmentCell column={column} department={department} />}
      renderRowLink={(department) =>
        !department.deletedAt && (
          <Link
            href={getDepartmentHref(department.id)}
            aria-label={department.name}
            className="absolute inset-0 outline-none focus-ring"
          />
        )
      }
      renderRowActions={(department) =>
        !department.deletedAt && (
          <>
            <Button asChild variant="ghost" size="icon-xs" className="text-muted-foreground">
              <a href={getHrmHref(department.id)} aria-label={`Open the HRM of ${department.name}`}>
                <IdCardIcon />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${department.name}`}
              onClick={() => onEdit(department.id)}
              className="text-muted-foreground"
            >
              <PencilIcon />
            </Button>
            <ConfirmDialog
              title={`Delete “${department.name}”?`}
              description="It stays in the list, marked as deleted, and can no longer be edited. Its users, roles, documents and todos are kept."
              destructive="Delete"
              onDestructive={() => onDelete(department.id)}
            >
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${department.name}`}
                className="text-muted-foreground"
              >
                <Trash2Icon />
              </Button>
            </ConfirmDialog>
          </>
        )
      }
    />
  );
}
