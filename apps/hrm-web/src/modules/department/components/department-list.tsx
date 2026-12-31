"use client";

import { PageLayout } from "@/modules/system";
import { Pager } from "@/shared/components/pager";
import { useSearch } from "@/shared/hooks/use-search";
import { Badge, cn, DataState, DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import Link from "next/link";
import { useDepartments } from "../hooks/use-departments";

const COLUMNS: DataTableColumn[] = [{ id: "name", label: "NAME", size: { width: 1 } }];

export function DepartmentList() {
  const { input, setInput, search, page, setPage } = useSearch();
  const { departments, pageCount, isLoading, hasError } = useDepartments(search, page);

  return (
    <PageLayout
      title="Departments"
      description="Companies whose people are managed here"
      search={{ value: input, onChange: setInput, placeholder: "Search by name" }}
    >
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={departments.length === 0}
        errorMessage="Could not load the departments."
        emptyMessage={search ? "No department matches." : "No department has been synced yet."}
      >
        <DataTable
          columns={COLUMNS}
          items={departments}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(_column, { name, deletedAt }) => (
            <div className="flex min-w-0 items-center gap-3">
              <Typography className={cn("truncate font-medium", deletedAt && "opacity-50")}>{name}</Typography>
              {deletedAt && (
                <Badge className="neutral">
                  <Typography>Deleted</Typography>
                </Badge>
              )}
            </div>
          )}
          renderRowLink={({ id, name }) => (
            <Link href={`/departments/${id}`} aria-label={name} className="absolute inset-0 outline-none focus-ring" />
          )}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
    </PageLayout>
  );
}
