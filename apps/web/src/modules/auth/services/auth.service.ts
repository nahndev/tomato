import type { User, UserSetting } from "@/modules/user";
import { API_BASE_URL, apiClient } from "@/shared/lib/api-client";

/** Opened by the browser itself: it redirects to the IAM login page. */
export function getLoginUrl({ next, isSwitchingAccount }: { next?: string; isSwitchingAccount?: boolean }): string {
  const params = new URLSearchParams();
  if (next) params.set("next", next);
  if (isSwitchingAccount) params.set("switchAccount", "true");
  return `${API_BASE_URL}/auth/login?${params}`;
}

/** Returns the page to open to log out of IAM too. */
export async function logout(): Promise<string> {
  const { data } = await apiClient.post<{ redirectTo: string }>("/auth/logout");
  return data.redirectTo;
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>("/auth/me");
  return data;
}

export async function saveSetting(setting: UserSetting): Promise<User> {
  const { data } = await apiClient.put<User>("/auth/me/setting", setting);
  return data;
}
