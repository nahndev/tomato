"use client";

import { useQuery } from "@tanstack/react-query";
import { authKeys } from "../auth.keys";
import { getCurrentUser } from "../services/auth.service";

export function useSession() {
  const { data: user, isLoading } = useQuery({ queryKey: authKeys.me, queryFn: getCurrentUser, retry: false });
  return { user, isLoading };
}
