import type { User, UserSetting } from "@/modules/user";
import { apiClient } from "@/shared/lib/api-client";
import type { LoginInput } from "../auth.schemas";

export async function login(input: LoginInput): Promise<User> {
  const { data } = await apiClient.post<User>("/auth/login", input);
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>("/auth/me");
  return data;
}

export async function saveSetting(setting: UserSetting): Promise<User> {
  const { data } = await apiClient.put<User>("/auth/me/setting", setting);
  return data;
}
