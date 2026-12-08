"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTodoTag, updateTodoTag } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import type { CreateTodoTagInput, TodoTag, UpdateTodoTagInput } from "../todo.types";

export function useTodoTagMutations(departmentId: string) {
  const queryClient = useQueryClient();
  const queryKey = todoKeys.tags(departmentId);
  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const addMutation = useMutation({
    mutationFn: (input: CreateTodoTagInput) => createTodoTag(departmentId, input),
    onSuccess: invalidate,
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTodoTagInput }) => updateTodoTag(departmentId, id, input),
    onMutate: ({ id, input }) =>
      queryClient.setQueryData<TodoTag[]>(queryKey, (tags) => tags?.map((tag) => (tag.id === id ? { ...tag, ...input } : tag))),
    onSettled: invalidate,
  });

  return {
    add: async (input: CreateTodoTagInput) => {
      await addMutation.mutateAsync(input);
    },
    update: async (id: string, input: UpdateTodoTagInput) => {
      await updateMutation.mutateAsync({ id, input });
    },
  };
}
