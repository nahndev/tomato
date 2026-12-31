"use client";

import { AppLayout, PageLayout, SidebarNav, SidebarShell } from "@/modules/system";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { DataState } from "@tomato/ui";
import type { ReactNode } from "react";
import { useDepartment } from "../hooks/use-department";

interface DepartmentLayoutProps {
  departmentId: string;
  children: ReactNode;
}

export function DepartmentLayout({ departmentId, children }: DepartmentLayoutProps) {
  const { department, error } = useDepartment(departmentId);
  const root = `/departments/${departmentId}`;
  const label = department?.deletedAt ? `${department.name} (deleted)` : department?.name;

  return (
    <AppLayout
      sidebar={
        <SidebarShell>
          <SidebarNav
            label={label ?? "Department"}
            items={[
              { label: "Users", href: root, icon: "users", activePrefix: `${root}/users/` },
              { label: "Jobs", href: `${root}/jobs`, icon: "briefcase" },
              { label: "Certification types", href: `${root}/certification-types`, icon: "award" },
              { label: "Certifications", href: `${root}/certifications`, icon: "badge" },
            ]}
          />
        </SidebarShell>
      }
    >
      {department ? (
        children
      ) : (
        <PageLayout title="Department" description="People, jobs and certifications">
          <DataState
            isLoading={!error}
            hasError={Boolean(error)}
            errorMessage={
              getApiErrorCode(error) === ErrorCode.NOT_FOUND
                ? "This department is not in the HRM yet. It appears once it has been synced."
                : "Could not load the department."
            }
          />
        </PageLayout>
      )}
    </AppLayout>
  );
}
