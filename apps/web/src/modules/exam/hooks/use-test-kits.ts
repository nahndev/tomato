"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TEST_KIT_PAGE_SIZE } from "../exam.constants";
import { testKitKeys } from "../exam.keys";
import type { TestKitInput } from "../exam.schemas";
import { createTestKit, deleteTestKit, listTestKits, updateTestKit } from "../services/test-kits.service";

export function useTestKits(search: string, page: number) {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: testKitKeys.all });

  const { data, isLoading, isError } = useQuery({
    queryKey: testKitKeys.list(search, page),
    queryFn: () => listTestKits(search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const addMutation = useMutation({ mutationFn: createTestKit, onSuccess });
  const editMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: TestKitInput }) => updateTestKit(id, input),
    onSuccess,
  });
  const removeMutation = useMutation({ mutationFn: deleteTestKit, onSuccess });

  return {
    testKits: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / TEST_KIT_PAGE_SIZE)),
    isLoading,
    hasError: isError,
    add: addMutation.mutateAsync,
    edit: (id: string, input: TestKitInput) => editMutation.mutateAsync({ id, input }),
    remove: removeMutation.mutateAsync,
  };
}
