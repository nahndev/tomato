"use client";

import { getUserFullName } from "@/modules/user";
import { DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import { useState } from "react";
import { CertificationColumn } from "../certification.constants";
import type { Certification } from "../certification.types";
import { formatDate } from "../certification.utils";
import { useCertificationMutations } from "../hooks/use-certification-mutations";
import { CertificationBadge } from "./certification-badge";
import { CertificationDetailDialog } from "./certification-detail-dialog";
import { CertificationFormDialog } from "./certification-form-dialog";

function CertificationCell({ column, certification }: { column: DataTableColumn; certification: Certification }) {
  const { user, type, number, issuedOn, expiresOn } = certification;

  switch (column.id) {
    case CertificationColumn.USER:
      return <Typography className="truncate font-medium">{getUserFullName(user)}</Typography>;
    case CertificationColumn.TYPE:
      return <Typography className="truncate font-medium">{type.name}</Typography>;
    case CertificationColumn.NUMBER:
      return <Typography className="truncate text-muted-foreground">{number}</Typography>;
    case CertificationColumn.ISSUED_ON:
      return <Typography className="truncate text-muted-foreground">{formatDate(issuedOn)}</Typography>;
    case CertificationColumn.EXPIRES_ON:
      return <Typography className="truncate text-muted-foreground">{expiresOn && formatDate(expiresOn)}</Typography>;
    default:
      return <CertificationBadge certification={certification} />;
  }
}

interface CertificationTableProps {
  departmentId: string;
  columns: DataTableColumn[];
  certifications: Certification[];
}

export function CertificationTable({ departmentId, columns, certifications }: CertificationTableProps) {
  const { edit } = useCertificationMutations(departmentId);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [edited, setEdited] = useState<Certification | null>(null);

  return (
    <>
      <DataTable
        columns={columns}
        items={certifications}
        renderHeader={(column) => <Typography>{column.label}</Typography>}
        renderCell={(column, certification) => <CertificationCell column={column} certification={certification} />}
        renderRowLink={({ id, type, user }) => (
          <button
            type="button"
            aria-label={`Open ${type.name} of ${getUserFullName(user)}`}
            onClick={() => setOpenedId(id)}
            className="absolute inset-0 outline-none focus-ring"
          />
        )}
      />
      <CertificationDetailDialog
        departmentId={departmentId}
        certification={certifications.find(({ id }) => id === openedId) ?? null}
        onEdit={() => {
          setEdited(certifications.find(({ id }) => id === openedId) ?? null);
          setOpenedId(null);
        }}
        onClose={() => setOpenedId(null)}
      />
      <CertificationFormDialog
        isOpen={Boolean(edited)}
        departmentId={departmentId}
        certification={edited}
        onSubmit={async (input) => {
          if (edited) await edit({ certification: edited, input });
        }}
        onClose={() => setEdited(null)}
      />
    </>
  );
}
