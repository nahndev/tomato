import { DepartmentSidebar } from "@/modules/department-workspace";
import { AppLayout } from "@/modules/system";
import type { ReactNode } from "react";

interface DepartmentLayoutProps {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}

export default async function DepartmentLayout({ params, children }: DepartmentLayoutProps) {
  const { slug } = await params;
  return <AppLayout sidebar={<DepartmentSidebar slug={slug} />}>{children}</AppLayout>;
}
