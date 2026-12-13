import { NavIcon, type SystemNavGroup } from "@/modules/system";

export const DepartmentSection = {
  USER: "user",
  DOCUMENTS: "documents",
  ROLES: "roles",
  PERMISSIONS: "permissions",
  TODOS: "todos",
} as const;
export type DepartmentSection = (typeof DepartmentSection)[keyof typeof DepartmentSection];

export const DEPARTMENT_SECTIONS: readonly SystemNavGroup[] = [
  {
    label: "Menu",
    children: [
      { label: "Users", href: `/${DepartmentSection.USER}`, icon: NavIcon.USERS },
      { label: "Documents", href: `/${DepartmentSection.DOCUMENTS}`, icon: NavIcon.FILE_TEXT },
      { label: "Roles", href: `/${DepartmentSection.ROLES}`, icon: NavIcon.SHIELD },
      { label: "Permissions", href: `/${DepartmentSection.PERMISSIONS}`, icon: NavIcon.KEY_ROUND },
      { label: "Todos", href: `/${DepartmentSection.TODOS}`, icon: NavIcon.LIST_TODO },
    ],
  },
];
