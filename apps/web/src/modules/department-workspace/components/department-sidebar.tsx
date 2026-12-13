"use client";

import { getDepartmentHref, useDepartment } from "@/modules/department";
import { PageSidebar } from "@/modules/system";
import { notFound } from "next/navigation";
import { DEPARTMENT_SECTIONS } from "../department-workspace.constants";

export function DepartmentSidebar({ slug }: { slug: string }) {
  const { department, isLoading, hasError } = useDepartment(slug);
  if (!isLoading && (hasError || !department)) notFound();

  return <PageSidebar items={DEPARTMENT_SECTIONS} basePath={getDepartmentHref(slug)} pinLabelPrefix={department?.name} />;
}
