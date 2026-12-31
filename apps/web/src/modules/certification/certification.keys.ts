export const certificationKeys = {
  all: (departmentId: string) => ["departments", departmentId, "certifications"] as const,
  byUser: (departmentId: string, userId: string, page: number) =>
    [...certificationKeys.all(departmentId), "user", userId, page] as const,
  byDepartment: (departmentId: string, search: string, status: string | null, page: number) =>
    [...certificationKeys.all(departmentId), "department", search, status, page] as const,
};
