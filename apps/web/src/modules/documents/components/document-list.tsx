"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useUsers } from "@/modules/user";
import { useDocuments } from "../hooks/use-documents";
import { DocumentFormDialog } from "./document-form-dialog";
import { DocumentRow } from "./document-row";

export function DocumentList({ departmentId }: { departmentId: string }) {
  const { documents, isLoading, hasError, add, edit, remove } =
    useDocuments(departmentId);
  const { users } = useUsers(departmentId);
  const query = useSearchValue();

  const normalizedQuery = query.toLowerCase();
  const visibleDocuments = documents.filter((document) =>
    document.title.toLowerCase().includes(normalizedQuery),
  );

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the document");
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <DocumentFormDialog owners={users} onSubmit={add}>
          <Button>
            <PlusIcon className="size-4" strokeWidth={2} />
            <Typography>New document</Typography>
          </Button>
        </DocumentFormDialog>
      </PageActionPortal>

      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={visibleDocuments.length === 0}
        errorMessage="Could not load the documents."
        emptyMessage={documents.length === 0 ? "No documents yet." : "No document matches."}
      >
        <ul className="flex flex-col gap-2">
          {visibleDocuments.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              owners={users}
              onEdit={edit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      </DataState>
    </div>
  );
}
