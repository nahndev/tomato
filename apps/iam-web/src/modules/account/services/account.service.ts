import { apiClient } from "@/shared/lib/api-client";
import type { ChangePasswordInput, Session } from "../account.types";

export async function changePassword(input: ChangePasswordInput): Promise<void> {
  await apiClient.put("/me/password", input);
}

export async function redeemPasswordLink(token: string, password: string): Promise<void> {
  await apiClient.post("/password-links/redeem", { token, password });
}

export async function listSessions(): Promise<Session[]> {
  const { data } = await apiClient.get<Session[]>("/me/sessions");
  return data;
}

export async function revokeSession(id: string): Promise<void> {
  await apiClient.delete(`/me/sessions/${encodeURIComponent(id)}`);
}
