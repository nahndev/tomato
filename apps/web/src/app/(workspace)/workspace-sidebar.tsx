"use client";

import { getDepartmentHref, useDepartmentMenu } from "@/modules/department";
import { AppSidebar, NavIcon, SYSTEM_NAV_ITEMS } from "@/modules/system";
import type { ReactNode } from "react";

export function WorkspaceSidebar({ children }: { children?: ReactNode }) {
  const { departments } = useDepartmentMenu();
  const departmentLinks = departments.map(({ id, name }) => ({
    label: name,
    href: getDepartmentHref(id),
    icon: NavIcon.BUILDING,
  }));
  const items = SYSTEM_NAV_ITEMS.map((group) => ({
    ...group,
    children: group.children.map((link) =>
      link.href === "/system/departments" ? { ...link, children: departmentLinks } : link,
    ),
  }));

  return <AppSidebar items={items}>{children}</AppSidebar>;
}
