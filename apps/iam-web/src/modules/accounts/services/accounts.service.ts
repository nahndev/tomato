import type { Account } from "@/modules/auth";
import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { ACCOUNT_PAGE_SIZE } from "../accounts.constants";
import type { CreateAccountInput, PasswordLink, UpdateAccountInput } from "../accounts.types";

export async function listAccounts(search: string, page: number): Promise<PaginatedResponse<Account>> {
  const { data } = await apiClient.get<PaginatedResponse<Account>>("/accounts", {
    params: { search, page, pageSize: ACCOUNT_PAGE_SIZE },
  });
  return data;
}

export async function createAccount(input: CreateAccountInput): Promise<Account> {
  const { data } = await apiClient.post<Account>("/accounts", input);
  return data;
}

export async function updateAccount(id: string, input: UpdateAccountInput): Promise<Account> {
  const { data } = await apiClient.patch<Account>(`/accounts/${id}`, input);
  return data;
}

export async function createPasswordLink(id: string): Promise<PasswordLink> {
  const { data } = await apiClient.post<PasswordLink>(`/accounts/${id}/password-links`);
  return data;
}
