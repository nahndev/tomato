"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Pager } from "@/shared/components/pager";
import { usePagedSearch } from "@/shared/hooks/use-paged-search";
import { Button, ConfirmDialog, DataState, DataTable, toast, Typography, type DataTableColumn } from "@tomato/ui";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TestKitColumn } from "../../exam.constants";
import type { TestKit } from "../../exam.types";
import { useTestKits } from "../../hooks/use-test-kits";
import { QuestionTypeCounts } from "./question-type-counts";
import { TestKitFormDialog } from "./test-kit-form-dialog";

const COLUMNS: DataTableColumn[] = [
  { id: TestKitColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: TestKitColumn.QUESTIONS, label: "QUESTIONS", size: { width: 1 } },
  { id: TestKitColumn.TYPES, label: "TYPES", size: { width: 4 } },
];

function renderCell({ id }: DataTableColumn, { name, typeCounts }: TestKit) {
  if (id === TestKitColumn.TYPES) return <QuestionTypeCounts typeCounts={typeCounts} />;
  if (id === TestKitColumn.QUESTIONS) {
    return (
      <Typography className="text-muted-foreground">
        {Object.values(typeCounts).reduce((total, count) => total + count, 0)}
      </Typography>
    );
  }
  return <Typography className="truncate font-medium">{name}</Typography>;
}

export function TestKitList() {
  const { search, page, setPage } = usePagedSearch(useSearchValue());
  const { testKits, pageCount, isLoading, hasError, add, edit, remove } = useTestKits(search, page);
  const [edited, setEdited] = useState<TestKit | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function openForm(testKit: TestKit | null) {
    setEdited(testKit);
    setIsFormOpen(true);
  }

  async function handleDelete({ id }: TestKit) {
    try {
      await remove(id);
      if (testKits.length === 1 && page > 1) setPage(page - 1);
    } catch {
      toast.error("Could not delete the test kit");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <Button onClick={() => openForm(null)}>
          <PlusIcon />
          <Typography>New test kit</Typography>
        </Button>
      </PageActionPortal>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={testKits.length === 0}
        errorMessage="Could not load the test kits."
        emptyMessage={search ? "No test kit matches." : "No test kits yet."}
      >
        <DataTable
          columns={COLUMNS}
          items={testKits}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={renderCell}
          renderRowLink={({ id, name }) => (
            <Link
              href={`/exam/test-kits/${id}`}
              aria-label={`Open ${name}`}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(testKit) => (
            <>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Rename ${testKit.name}`}
                onClick={() => openForm(testKit)}
                className="text-muted-foreground"
              >
                <PencilIcon />
              </Button>
              <ConfirmDialog
                title={`Delete “${testKit.name}”?`}
                description="Its questions are deleted too. This action cannot be undone."
                destructive="Delete"
                onDestructive={() => void handleDelete(testKit)}
              >
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Delete ${testKit.name}`}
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
      <TestKitFormDialog
        isOpen={isFormOpen}
        testKit={edited}
        onSubmit={(input) => (edited ? edit(edited.id, input) : add(input))}
        onClose={() => setIsFormOpen(false)}
      />
    </div>
  );
}
