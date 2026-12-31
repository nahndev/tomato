export const userKeys = {
  all: (departmentId: string) => ["users", departmentId] as const,
  list: (departmentId: string, search: string, page: number) => [...userKeys.all(departmentId), search, page] as const,
};
