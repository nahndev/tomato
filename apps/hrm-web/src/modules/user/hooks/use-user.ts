"use client";

import { useQuery } from "@tanstack/react-query";
import { getUser } from "../services/users.service";
import { userKeys } from "../user.keys";

export function useUser(departmentId: string, id: string) {
  const { data: user, error } = useQuery({
    queryKey: userKeys.detail(departmentId, id),
    queryFn: () => getUser(departmentId, id),
    retry: false,
  });
  return { user, error };
}
