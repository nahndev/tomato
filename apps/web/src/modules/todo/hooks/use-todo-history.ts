"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { listTodoHistory } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import { useTodoMutations } from "./use-todo-mutations";

export function useTodoHistory(departmentId: string, before: string, ownerId?: string) {
  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: todoKeys.history(departmentId, before, ownerId),
    queryFn: ({ pageParam, signal }) => listTodoHistory(departmentId, before, pageParam, ownerId, signal),
    initialPageParam: 1,
    getNextPageParam: ({ page, pageSize, total }) => (page * pageSize < total ? page + 1 : undefined),
  });

  return {
    todos: data?.pages.flatMap((page) => page.items) ?? [],
    total: data?.pages[0]?.total ?? 0,
    isLoading,
    hasError: isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    ...useTodoMutations(departmentId),
  };
}
