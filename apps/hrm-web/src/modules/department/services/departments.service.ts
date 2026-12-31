import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { DEPARTMENT_PAGE_SIZE } from "../department.constants";
import type { Department } from "../department.types";

export async function listDepartments(search: string, page: number): Promise<PaginatedResponse<Department>> {
  const { data } = await apiClient.get<PaginatedResponse<Department>>("/departments", {
    params: { search, page, pageSize: DEPARTMENT_PAGE_SIZE },
  });
  return data;
}

export async function getDepartment(id: string): Promise<Department> {
  const { data } = await apiClient.get<Department>(`/departments/${encodeURIComponent(id)}`);
  return data;
}
