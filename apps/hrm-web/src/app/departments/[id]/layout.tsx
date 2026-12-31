import { DepartmentLayout } from "@/modules/department";
import type { ReactNode } from "react";

interface LayoutProps {
  params: Promise<{ id: string }>;
  children: ReactNode;
}

export default async function Layout({ params, children }: LayoutProps) {
  const { id } = await params;

  return <DepartmentLayout departmentId={id}>{children}</DepartmentLayout>;
}
