import { apiClient } from "@/shared/lib/api-client";
import type { Account, LoginInput } from "../auth.types";

/** Returns the URL to open next, which goes back to the app that asked for the login. */
export async function login(interactionId: string, input: LoginInput): Promise<string> {
  const { data } = await apiClient.post<{ redirectTo: string }>(
    `/interactions/${encodeURIComponent(interactionId)}/login`,
    input,
  );
  return data.redirectTo;
}

export async function getMe(): Promise<Account> {
  const { data } = await apiClient.get<Account>("/me");
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.delete("/me/sessions/current");
}
