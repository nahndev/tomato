"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUser, deleteUser, listUsers, updateUser } from "../services/users.service";
import { USER_PAGE_SIZE } from "../user.constants";
import { userKeys } from "../user.keys";
import type { UserInput } from "../user.schemas";

export function useUsers(departmentId: string, search: string, page: number) {
  const queryClient = useQueryClient();
  // Everything: the certifications show the names of the users too.
  const onSuccess = () => queryClient.invalidateQueries();

  const { data, isLoading, isError } = useQuery({
    queryKey: userKeys.list(departmentId, search, page),
    queryFn: () => listUsers(departmentId, search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const addMutation = useMutation({ mutationFn: (input: UserInput) => createUser(departmentId, input), onSuccess });
  const editMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UserInput }) => updateUser(departmentId, id, input),
    onSuccess,
  });
  const removeMutation = useMutation({ mutationFn: (id: string) => deleteUser(departmentId, id), onSuccess });

  return {
    users: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / USER_PAGE_SIZE)),
    isLoading,
    hasError: isError,
    add: async (input: UserInput) => {
      await addMutation.mutateAsync(input);
    },
    edit: async (id: string, input: UserInput) => {
      await editMutation.mutateAsync({ id, input });
    },
    remove: removeMutation.mutateAsync,
  };
}
