export const userKeys = {
  all: (departmentId: string) => ["users", departmentId] as const,
  list: (departmentId: string, search: string, page: number) => [...userKeys.all(departmentId), "list", search, page] as const,
  detail: (departmentId: string, id: string) => [...userKeys.all(departmentId), "detail", id] as const,
};
