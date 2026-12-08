"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTodo, deleteTodo, setTodoCompleted } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import type { ParsedTodoTitle } from "../utils/parse-todo-title";

export function useTodoMutations(departmentId: string) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: todoKeys.all(departmentId) });

  const addMutation = useMutation({
    mutationFn: ({ title, startAt }: ParsedTodoTitle) =>
      createTodo(departmentId, { title, startAt: startAt?.toISOString() }),
    onSuccess: invalidate,
  });
  const completeMutation = useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      setTodoCompleted(departmentId, id, isCompleted),
    onSettled: invalidate,
  });
  const removeMutation = useMutation({
    mutationFn: (id: string) => deleteTodo(departmentId, id),
    onSuccess: invalidate,
  });

  return {
    add: async (todo: ParsedTodoTitle) => {
      await addMutation.mutateAsync(todo);
    },
    setCompleted: async (id: string, isCompleted: boolean) => {
      await completeMutation.mutateAsync({ id, isCompleted });
    },
    remove: async (id: string) => {
      await removeMutation.mutateAsync(id);
    },
  };
}
