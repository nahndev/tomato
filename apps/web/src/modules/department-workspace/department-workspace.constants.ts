import { NavIcon, type SystemNavGroup } from "@/modules/system";

export const DepartmentSection = {
  USER: "user",
  JOBS: "jobs",
  CERTIFICATION_TYPES: "certification-types",
  CERTIFICATIONS: "certifications",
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
      { label: "Jobs", href: `/${DepartmentSection.JOBS}`, icon: NavIcon.BRIEFCASE },
      { label: "Certification types", href: `/${DepartmentSection.CERTIFICATION_TYPES}`, icon: NavIcon.AWARD },
      { label: "Certifications", href: `/${DepartmentSection.CERTIFICATIONS}`, icon: NavIcon.BADGE_CHECK },
      { label: "Documents", href: `/${DepartmentSection.DOCUMENTS}`, icon: NavIcon.FILE_TEXT },
      { label: "Roles", href: `/${DepartmentSection.ROLES}`, icon: NavIcon.SHIELD },
      { label: "Permissions", href: `/${DepartmentSection.PERMISSIONS}`, icon: NavIcon.KEY_ROUND },
      { label: "Todos", href: `/${DepartmentSection.TODOS}`, icon: NavIcon.LIST_TODO },
    ],
  },
];
