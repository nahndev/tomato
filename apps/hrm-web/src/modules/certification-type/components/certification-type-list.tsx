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
import { CertificationTypeColumn } from "../certification-type.constants";
import type { CertificationType } from "../certification-type.types";
import { useCertificationTypes } from "../hooks/use-certification-types";
import { CertificationTypeFormDialog } from "./certification-type-form-dialog";

const COLUMNS: DataTableColumn[] = [
  { id: CertificationTypeColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: CertificationTypeColumn.EXPIRING_SOON_DAYS, label: "WARNING PERIOD", size: { width: 1 } },
];

interface CertificationTypeListProps {
  departmentId: string;
}

export function CertificationTypeList({ departmentId }: CertificationTypeListProps) {
  const { department } = useDepartment(departmentId);
  const { input, setInput, search, page, setPage } = useSearch();
  const { certificationTypes, pageCount, isLoading, hasError, add, edit, remove } = useCertificationTypes(departmentId, search, page);
  const [edited, setEdited] = useState<CertificationType | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function openForm(certificationType: CertificationType | null) {
    setEdited(certificationType);
    setIsFormOpen(true);
  }

  async function handleDelete({ id, name }: CertificationType) {
    try {
      await remove(id);
      if (certificationTypes.length === 1 && page > 1) setPage(page - 1);
    } catch (error) {
      toast.error(
        getApiErrorCode(error) === ErrorCode.CONFLICT
          ? `“${name}” cannot be deleted: a certification uses it.`
          : "Could not delete the certification type",
      );
    }
  }

  return (
    <PageLayout
      title="Certification types"
      description="Kinds of certifications, and when they warn before expiring"
      search={{ value: input, onChange: setInput, placeholder: "Search by name" }}
      actions={
        department && !department.deletedAt && (
          <Button onClick={() => openForm(null)}>
            <PlusIcon />
            <Typography>New certification type</Typography>
          </Button>
        )
      }
    >
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={certificationTypes.length === 0}
        errorMessage="Could not load the certification types."
        emptyMessage={search ? "No certification type matches." : "No certification types yet."}
      >
        <DataTable
          columns={COLUMNS}
          items={certificationTypes}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(column, { name, expiringSoonDays }) =>
            column.id === CertificationTypeColumn.EXPIRING_SOON_DAYS ? (
              <Typography className="truncate text-muted-foreground">
                {expiringSoonDays === 1 ? "1 day" : `${expiringSoonDays} days`}
              </Typography>
            ) : (
              <Typography className="truncate font-medium">{name}</Typography>
            )
          }
          renderRowLink={(certificationType) => (
            <button
              type="button"
              aria-label={`Edit ${certificationType.name}`}
              onClick={() => openForm(certificationType)}
              className="absolute inset-0 outline-none focus-ring"
            />
          )}
          renderRowActions={(certificationType) => (
            <ConfirmDialog
              title={`Delete “${certificationType.name}”?`}
              description="This action cannot be undone."
              destructive="Delete"
              onDestructive={() => void handleDelete(certificationType)}
            >
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${certificationType.name}`}
                className="text-muted-foreground"
              >
                <Trash2Icon />
              </Button>
            </ConfirmDialog>
          )}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
      <CertificationTypeFormDialog
        isOpen={isFormOpen}
        certificationType={edited}
        onSubmit={(values) => (edited ? edit(edited.id, values) : add(values))}
        onClose={() => setIsFormOpen(false)}
      />
    </PageLayout>
  );
}
