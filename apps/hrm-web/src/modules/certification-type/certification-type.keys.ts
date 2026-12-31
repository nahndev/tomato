export const certificationTypeKeys = {
  list: (departmentId: string, search: string, page: number) =>
    ["certification-types", departmentId, "list", search, page] as const,
  all: (departmentId: string) => ["certification-types", departmentId, "all"] as const,
};
