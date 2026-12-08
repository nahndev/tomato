"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTodo, deleteTodo, listTodos, setTodoCompleted } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import type { TodoRange } from "../todo.types";
import type { ParsedTodoTitle } from "../utils/parse-todo-title";

export function useTodos(departmentId: string, range: TodoRange) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: todoKeys.all(departmentId) });

  const { data, isLoading, isError } = useQuery({
    queryKey: todoKeys.range(departmentId, range),
    queryFn: ({ signal }) => listTodos(departmentId, range, signal),
    placeholderData: keepPreviousData,
  });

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
    todos: data ?? [],
    isLoading,
    hasError: isError,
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
