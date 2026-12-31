import { BoardMenu } from "@/modules/board";
import { DepartmentFastMenu } from "@/modules/department-workspace";
import { AppLayout } from "@/modules/system";
import type { ReactNode } from "react";
import { WorkspaceSidebar } from "./workspace-sidebar";

export default function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <AppLayout
      sidebar={
        <WorkspaceSidebar>
          <DepartmentFastMenu />
          <BoardMenu />
        </WorkspaceSidebar>
      }
    >
      {children}
    </AppLayout>
  );
}
