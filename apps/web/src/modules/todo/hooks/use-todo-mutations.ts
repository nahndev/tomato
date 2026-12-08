"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTodo, deleteTodo, editTodo, setTodoCompleted } from "../services/todo.service";
import { todoKeys } from "../todo.keys";
import type { TodoDraft } from "../todo.types";

export function useTodoMutations(departmentId: string) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: todoKeys.all(departmentId) });

  const addMutation = useMutation({
    mutationFn: ({ raw, title, deadlineAt }: TodoDraft) =>
      createTodo(departmentId, { raw, title, deadlineAt: deadlineAt?.toISOString() }),
    onSuccess: invalidate,
  });
  const editMutation = useMutation({
    mutationFn: ({ id, draft: { raw, title, deadlineAt } }: { id: string; draft: TodoDraft }) =>
      editTodo(departmentId, id, { raw, title, deadlineAt: deadlineAt?.toISOString() ?? null }),
    onSettled: invalidate,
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
    add: async (draft: TodoDraft) => {
      await addMutation.mutateAsync(draft);
    },
    edit: async (id: string, draft: TodoDraft) => {
      await editMutation.mutateAsync({ id, draft });
    },
    setCompleted: async (id: string, isCompleted: boolean) => {
      await completeMutation.mutateAsync({ id, isCompleted });
    },
    remove: async (id: string) => {
      await removeMutation.mutateAsync(id);
    },
  };
}
