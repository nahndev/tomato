export const DEPARTMENT_LIST_PAGE_SIZE = 100;
export const DEPARTMENT_AUTO_SAVE_DELAY = 800;
export const DEPARTMENT_DRAWER_WIDTH = 480;

export const DepartmentColumn = {
  NAME: "name",
  UPDATED: "updated",
} as const;
export type DepartmentColumn = (typeof DepartmentColumn)[keyof typeof DepartmentColumn];
