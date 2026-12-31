export const jobKeys = {
  list: (departmentId: string, search: string, page: number) =>
    ["departments", departmentId, "jobs", "list", search, page] as const,
  all: (departmentId: string) => ["departments", departmentId, "jobs", "all"] as const,
};
