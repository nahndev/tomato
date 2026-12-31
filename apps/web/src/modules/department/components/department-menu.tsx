"use client";

import { NavIcon, SidebarNav } from "@/modules/system";
import { getDepartmentHref } from "../department.utils";
import { useDepartmentMenu } from "../hooks/use-department-menu";

export function DepartmentMenu() {
  const { departments } = useDepartmentMenu();

  return (
    <SidebarNav
      items={[
        {
          label: "Department",
          href: "/system/departments",
          children: departments.map(({ id, name }) => ({
            label: name,
            href: getDepartmentHref(id),
            icon: NavIcon.BUILDING,
          })),
        },
      ]}
    />
  );
}
