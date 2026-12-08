"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "../auth.keys";
import type { LoginInput } from "../auth.schemas";
import { getCurrentUser, login, logout } from "../services/auth.service";

export function useSession() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery({ queryKey: authKeys.me, queryFn: getCurrentUser, retry: false });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (connected) => {
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, connected);
    },
  });
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.clear(),
  });

  return {
    user,
    isLoading,
    login: async (input: LoginInput) => {
      await loginMutation.mutateAsync(input);
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
  };
}
