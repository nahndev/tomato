export const departmentKeys = {
  list: (search: string, page: number) => ["departments", "list", search, page] as const,
  detail: (id: string) => ["departments", "detail", id] as const,
};
