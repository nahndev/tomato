"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ACCOUNT_PAGE_SIZE } from "../accounts.constants";
import { accountsKeys } from "../accounts.keys";
import type { UpdateAccountInput } from "../accounts.types";
import { createAccount, listAccounts, updateAccount } from "../services/accounts.service";

export function useAccounts(search: string, page: number) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: accountsKeys.all });
  const { data, isLoading, error } = useQuery({
    queryKey: accountsKeys.list(search, page),
    queryFn: () => listAccounts(search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const createMutation = useMutation({ mutationFn: createAccount, onSuccess: () => void invalidate() });
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAccountInput }) => updateAccount(id, input),
    onSuccess: invalidate,
  });

  return {
    accounts: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / ACCOUNT_PAGE_SIZE)),
    isLoading,
    error,
    create: createMutation.mutateAsync,
    update: async (id: string, input: UpdateAccountInput) => {
      await updateMutation.mutateAsync({ id, input });
    },
  };
}
