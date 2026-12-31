import { BoardMenu } from "@/modules/board";
import { DepartmentMenu } from "@/modules/department";
import { DepartmentFastMenu } from "@/modules/department-workspace";
import { AppLayout, AppSidebar } from "@/modules/system";
import type { ReactNode } from "react";

export default function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <AppLayout
      sidebar={
        <AppSidebar>
          <DepartmentFastMenu />
          <BoardMenu />
          <DepartmentMenu />
        </AppSidebar>
      }
    >
      {children}
    </AppLayout>
  );
}
