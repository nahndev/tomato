export const certificationTypeKeys = {
  list: (departmentId: string, search: string, page: number) =>
    ["departments", departmentId, "certification-types", "list", search, page] as const,
  all: (departmentId: string) => ["departments", departmentId, "certification-types", "all"] as const,
};
