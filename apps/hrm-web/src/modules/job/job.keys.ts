export const jobKeys = {
  list: (departmentId: string, search: string, page: number) =>
    ["jobs", departmentId, "list", search, page] as const,
  all: (departmentId: string) => ["jobs", departmentId, "all"] as const,
};
