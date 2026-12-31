"use client";

import { PageActionPortal, useSearchValue } from "@/modules/system";
import { Pager } from "@/shared/components/pager";
import { usePagedSearch } from "@/shared/hooks/use-paged-search";
import {
  DataState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from "@tomato/ui";
import { useState } from "react";
import {
  CertificationDisplayBadge,
  DEPARTMENT_CERTIFICATION_COLUMNS,
  type CertificationDisplay,
} from "../certification.constants";
import { useDepartmentCertifications } from "../hooks/use-certifications";
import { CertificationTable } from "./certification-table";

/** A select item cannot have an empty value. */
const ALL_STATUSES = "all";

interface DepartmentCertificationsProps {
  departmentId: string;
}

export function DepartmentCertifications({ departmentId }: DepartmentCertificationsProps) {
  const { search, page, setPage } = usePagedSearch(useSearchValue());
  const [status, setStatus] = useState<CertificationDisplay | null>(null);
  const { certifications, pageCount, isLoading, hasError } = useDepartmentCertifications(
    departmentId,
    search,
    status,
    page,
  );

  // The last item of the page was deleted, or left the filter.
  if (page > pageCount && !isLoading && !hasError) setPage(pageCount);

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <PageActionPortal>
        <Select
          value={status ?? ALL_STATUSES}
          onValueChange={(value) => {
            setStatus(value === ALL_STATUSES ? null : (value as CertificationDisplay));
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="Status" className="w-44 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_STATUSES}>
              <Typography>All statuses</Typography>
            </SelectItem>
            {Object.entries(CertificationDisplayBadge).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                <Typography>{label}</Typography>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageActionPortal>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={certifications.length === 0}
        errorMessage="Could not load the certifications."
        emptyMessage={search || status ? "No certification matches." : "No certifications yet."}
      >
        <CertificationTable
          departmentId={departmentId}
          columns={DEPARTMENT_CERTIFICATION_COLUMNS}
          certifications={certifications}
        />
        <Pager page={page} pageCount={pageCount} onChange={setPage} />
      </DataState>
    </div>
  );
}
