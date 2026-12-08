"use client";

import { useSession } from "@/modules/auth";
import { useDepartment } from "@/modules/department";
import { SidebarNav } from "@/modules/system";
import { DEPARTMENT_SECTIONS } from "../department-workspace.constants";

export function DepartmentFastMenu() {
  const { user } = useSession();

  return user ? <DepartmentFastMenuGroups departmentId={user.departmentId} /> : null;
}

function DepartmentFastMenuGroups({ departmentId }: { departmentId: string }) {
  const { department } = useDepartment(departmentId);
  if (!department) return null;

  return (
    <SidebarNav
      items={[{ label: department.name, children: DEPARTMENT_SECTIONS.flatMap(({ children }) => children) }]}
    />
  );
}
