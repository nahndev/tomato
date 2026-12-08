import type { SystemNavGroup } from "@/modules/system";
import { FileTextIcon, KeyRoundIcon, ListTodoIcon, ShieldIcon, UsersIcon } from "lucide-react";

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
      { label: "Users", href: `/${DepartmentSection.USER}`, icon: UsersIcon },
      { label: "Documents", href: `/${DepartmentSection.DOCUMENTS}`, icon: FileTextIcon },
      { label: "Roles", href: `/${DepartmentSection.ROLES}`, icon: ShieldIcon },
      { label: "Permissions", href: `/${DepartmentSection.PERMISSIONS}`, icon: KeyRoundIcon },
      { label: "Todos", href: `/${DepartmentSection.TODOS}`, icon: ListTodoIcon },
    ],
  },
];
