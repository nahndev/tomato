"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { listTodos } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import type { TodoRange } from "../todo.types";
import { useTodoMutations } from "./use-todo-mutations";

// Todos of `ownerId`, or of every user of the department when left out.
export function useTodos(departmentId: string, range: TodoRange, ownerId?: string) {
  const { data, isLoading, isError } = useQuery({
    queryKey: todoKeys.range(departmentId, range, ownerId),
    queryFn: ({ signal }) => listTodos(departmentId, range, ownerId, signal),
    placeholderData: keepPreviousData,
  });

  return { todos: data ?? [], isLoading, hasError: isError, ...useTodoMutations(departmentId) };
}
