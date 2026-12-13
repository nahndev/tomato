"use client";

import { getDepartmentHref, useDepartment } from "@/modules/department";
import { PageNavigation } from "@/modules/system";
import { notFound } from "next/navigation";
import { DEPARTMENT_SECTIONS } from "../department-workspace.constants";

export function DepartmentNavigation({ slug }: { slug: string }) {
  const { department, isLoading, hasError } = useDepartment(slug);
  if (!isLoading && (hasError || !department)) notFound();

  return (
    <PageNavigation
      items={DEPARTMENT_SECTIONS.flatMap((section) => section.children)}
      basePath={getDepartmentHref(slug)}
    />
  );
}
