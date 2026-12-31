"use client";

import { useDepartment } from "@/modules/department";
import { PageLayout } from "@/modules/system";
import { Pager } from "@/shared/components/pager";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { useSearch } from "@/shared/hooks/use-search";
import { getApiErrorCode } from "@/shared/lib/api-client";
import {
  Button,
  ConfirmDialog,
  DataState,
  DataTable,
  toast,
  Typography,
  type DataTableColumn,
} from "@tomato/ui";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import type { Job } from "../job.types";
import { useJobs } from "../hooks/use-jobs";
import { JobFormDialog } from "./job-form-dialog";

const COLUMNS: DataTableColumn[] = [{ id: "name", label: "NAME", size: { width: 1 } }];

interface JobListProps {
  departmentId: string;
}

export function JobList({ departmentId }: JobListProps) {
  const { department } = useDepartment(departmentId);
  const { input, setInput, search, page, setPage } = useSearch();
  const { jobs, pageCount, isLoading, hasError, add, edit, remove } = useJobs(departmentId, search, page);
  const [edited, setEdited] = useState<Job | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function openForm(job: Job | null) {
    setEdited(job);
    setIsFormOpen(true);
  }

  async function handleDelete({ id, name }: Job) {
    try {
      await remove(id);
      if (jobs.length === 1 && page > 1) setPage(page - 1);
    } catch (error) {
      toast.error(
        getApiErrorCode(error) === ErrorCode.CONFLICT
          ? `“${name}” cannot be deleted: a user still has it.`
          : "Could not delete the job",
      );
    }
  }

  return (
    <PageLayout
      title="Jobs"
      description="What the users of this department do"
      search={{ value: input, onChange: setInput, placeholder: "Search by name" }}
      actions={
        department && !department.deletedAt && (
          <Button onClick={() => openForm(null)}>
            <PlusIcon />
            <Typography>New job</Typography>
          </Button>
        )
      }
    >
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={jobs.length === 0}
        errorMessage="Could not load the jobs."
        emptyMessage={search ? "No job matches." : "No jobs yet."}
      >
        <DataTable
          columns={COLUMNS}
          items={jobs}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(_column, { name }) => <Typography className="truncate font-medium">{name}</Typography>}
          renderRowLink={(job) => (
            <button
              type="button"
              aria-label={`Edit ${job.name}`}
              onClick={() => openForm(job)}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(job) => (
            <ConfirmDialog
              title={`Delete “${job.name}”?`}
              description="This action cannot be undone."
              destructive="Delete"
              onDestructive={() => void handleDelete(job)}
            >
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${job.name}`}
                className="text-muted-foreground"
              >
                <Trash2Icon />
              </Button>
            </ConfirmDialog>
          )}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
      <JobFormDialog
        isOpen={isFormOpen}
        job={edited}
        onSubmit={(values) => (edited ? edit(edited.id, values) : add(values))}
        onClose={() => setIsFormOpen(false)}
      />
    </PageLayout>
  );
}
