import { BoardMenu } from "@/modules/board";
import { DepartmentMenu } from "@/modules/department";
import { DepartmentFastMenu } from "@/modules/department-workspace";
import { AppLayout } from "@/modules/system";
import type { ReactNode } from "react";

export default function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <AppLayout
      sidebar={
        <>
          <DepartmentFastMenu />
          <BoardMenu />
          <DepartmentMenu />
        </>
      }
    >
      {children}
    </AppLayout>
  );
}
