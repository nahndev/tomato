import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { USER_PAGE_SIZE } from "../user.constants";
import type { UserInput } from "../user.schemas";
import type { User } from "../user.types";

const getUsersUrl = (departmentId: string) => `/departments/${encodeURIComponent(departmentId)}/users`;

export async function listUsers(departmentId: string, search: string, page: number): Promise<PaginatedResponse<User>> {
  const { data } = await apiClient.get<PaginatedResponse<User>>(getUsersUrl(departmentId), {
    params: { search, page, pageSize: USER_PAGE_SIZE },
  });
  return data;
}

export async function getUser(departmentId: string, id: string): Promise<User> {
  const { data } = await apiClient.get<User>(`${getUsersUrl(departmentId)}/${encodeURIComponent(id)}`);
  return data;
}

export async function createUser(departmentId: string, input: UserInput): Promise<User> {
  const { data } = await apiClient.post<User>(getUsersUrl(departmentId), input);
  return data;
}

export async function updateUser(departmentId: string, id: string, input: UserInput): Promise<User> {
  const { data } = await apiClient.patch<User>(`${getUsersUrl(departmentId)}/${id}`, input);
  return data;
}

export async function deleteUser(departmentId: string, id: string): Promise<void> {
  await apiClient.delete(`${getUsersUrl(departmentId)}/${id}`);
}
