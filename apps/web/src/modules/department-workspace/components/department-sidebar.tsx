"use client";

import { getDepartmentHref } from "@/modules/department";
import { PageSidebar } from "@/modules/system";
import { DEPARTMENT_SECTIONS } from "../department-workspace.constants";

export function DepartmentSidebar({ slug }: { slug: string }) {
  return <PageSidebar items={DEPARTMENT_SECTIONS} basePath={getDepartmentHref(slug)} />;
}
