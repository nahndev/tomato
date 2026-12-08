"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { listTodoTags } from "../services/todo.service";
import { todoKeys } from "../todo.keys";

export function useTodoTags(departmentId: string) {
  const { data } = useQuery({
    queryKey: todoKeys.tags(departmentId),
    queryFn: ({ signal }) => listTodoTags(departmentId, signal),
  });
  const colors = useMemo(() => new Map((data ?? []).map((tag) => [tag.name, tag.color])), [data]);
  return { tags: data ?? [], colors };
}
