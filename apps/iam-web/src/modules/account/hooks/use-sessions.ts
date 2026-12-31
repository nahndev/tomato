"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountKeys } from "../account.keys";
import { listSessions, revokeSession } from "../services/account.service";

export function useSessions() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: accountKeys.sessions, queryFn: listSessions });
  const revokeMutation = useMutation({
    mutationFn: revokeSession,
    onSettled: () => queryClient.invalidateQueries({ queryKey: accountKeys.sessions }),
  });

  return { sessions: data ?? [], isLoading, hasError: isError, revoke: revokeMutation.mutateAsync };
}
