import type { SystemNavGroup } from "@/modules/system";
import { FileTextIcon, HistoryIcon, KeyRoundIcon, ListTodoIcon, ShieldIcon, UsersIcon } from "lucide-react";

export const DepartmentSection = {
  USER: "user",
  DOCUMENTS: "documents",
  ROLES: "roles",
  PERMISSIONS: "permissions",
  TODO_DAILY: "todos/daily",
  TODO_HISTORY: "todos/history",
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
    ],
  },
  {
    label: "Todo",
    children: [
      { label: "Daily", href: `/${DepartmentSection.TODO_DAILY}`, icon: ListTodoIcon },
      { label: "History", href: `/${DepartmentSection.TODO_HISTORY}`, icon: HistoryIcon },
    ],
  },
];
