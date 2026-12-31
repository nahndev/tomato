"use client";

import { useQuery } from "@tanstack/react-query";
import { testKitKeys } from "../exam.keys";
import { getTestKit } from "../services/test-kits.service";

export function useTestKit(id: string) {
  const { data, isLoading, isError } = useQuery({
    queryKey: testKitKeys.detail(id),
    queryFn: () => getTestKit(id),
    retry: false,
  });
  return { testKit: data, isLoading, hasError: isError };
}
