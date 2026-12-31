"use client";

import { getDepartmentHref, useDepartment } from "@/modules/department";
import { getSidebarItemClass, SidebarNav, SidebarShell } from "@/modules/system";
import { Typography } from "@tomato/ui";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEPARTMENT_SECTIONS } from "../department-workspace.constants";

export function DepartmentSidebar({ slug }: { slug: string }) {
  const { department, isLoading, hasError } = useDepartment(slug);
  if (!isLoading && (hasError || !department)) notFound();

  return (
    <SidebarShell isPinnable={department !== undefined} pinLabelPrefix={department?.name}>
      <Link href="/system/departments" className={getSidebarItemClass()}>
        <ArrowLeftIcon className="size-5 shrink-0" strokeWidth={1.75} />
        <Typography className="truncate text-sm">All departments</Typography>
      </Link>
      <SidebarNav
        items={[
          {
            label: department?.name ?? "Department",
            children: DEPARTMENT_SECTIONS.flatMap(({ children }) => children),
          },
        ]}
        basePath={getDepartmentHref(slug)}
      />
    </SidebarShell>
  );
}
