"use client";

import { useDepartment } from "@/modules/department";
import { Pager } from "@/shared/components/pager";
import { Button, DataState, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { USER_CERTIFICATION_COLUMNS } from "../certification.constants";
import { useCertificationMutations } from "../hooks/use-certification-mutations";
import { useUserCertifications } from "../hooks/use-certifications";
import { CertificationFormDialog } from "./certification-form-dialog";
import { CertificationTable } from "./certification-table";

interface UserCertificationsProps {
  departmentId: string;
  userId: string;
}

export function UserCertifications({ departmentId, userId }: UserCertificationsProps) {
  const { department } = useDepartment(departmentId);
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { certifications, pageCount, isLoading, hasError } = useUserCertifications(departmentId, userId, page);
  const { add } = useCertificationMutations(departmentId);

  // The last item of the page was deleted.
  if (page > pageCount && !isLoading && !hasError) setPage(pageCount);

  return (
    <section aria-labelledby="certifications-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Typography as="h2" id="certifications-heading" className="font-semibold">
          Certifications
        </Typography>
        {department && !department.deletedAt && (
          <Button onClick={() => setIsFormOpen(true)}>
            <PlusIcon />
            <Typography>New certification</Typography>
          </Button>
        )}
      </div>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={certifications.length === 0}
        errorMessage="Could not load the certifications."
        emptyMessage="No certifications yet."
      >
        <CertificationTable
          departmentId={departmentId}
          columns={USER_CERTIFICATION_COLUMNS}
          certifications={certifications}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
      <CertificationFormDialog
        isOpen={isFormOpen}
        departmentId={departmentId}
        certification={null}
        onSubmit={(input) => add({ userId, input })}
        onClose={() => setIsFormOpen(false)}
      />
    </section>
  );
}
