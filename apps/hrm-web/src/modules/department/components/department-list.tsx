"use client";

import { Pager } from "@/shared/components/pager";
import { useSearch } from "@/shared/hooks/use-search";
import { Badge, cn, DataState, DataTable, Input, Typography, type DataTableColumn } from "@tomato/ui";
import Link from "next/link";
import { useDepartments } from "../hooks/use-departments";

const COLUMNS: DataTableColumn[] = [{ id: "name", label: "NAME", size: { width: 1 } }];

export function DepartmentList() {
  const { input, setInput, search, page, setPage } = useSearch();
  const { departments, pageCount, isLoading, hasError } = useDepartments(search, page);

  return (
    <section aria-labelledby="departments-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Typography as="h1" id="departments-heading" className="text-lg font-semibold">
          Departments
        </Typography>
        <Input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search by name"
          aria-label="Search departments by name"
          className="ml-auto w-full max-w-xs bg-card"
        />
      </div>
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
    </section>
  );
}
