"use client";

import { useQuery } from "@tanstack/react-query";
import { authKeys } from "../auth.keys";
import { getMe } from "../services/auth.service";

export function useMe() {
  const { data: account, error } = useQuery({ queryKey: authKeys.me, queryFn: getMe, retry: false });
  return { account, error };
}
