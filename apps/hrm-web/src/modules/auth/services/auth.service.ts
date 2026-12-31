import { apiClient } from "@/shared/lib/api-client";
import type { Account } from "../auth.types";

export async function getMe(): Promise<Account> {
  const { data } = await apiClient.get<Account>("/auth/me");
  return data;
}

/** Logs out of the HRM only: IAM stays logged in. */
export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}
