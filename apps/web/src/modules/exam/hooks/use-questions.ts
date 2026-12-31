"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { testKitKeys } from "../exam.keys";
import type { QuestionInput } from "../exam.schemas";
import type { Question } from "../exam.types";
import {
  createQuestion,
  deleteQuestion,
  listQuestions,
  orderQuestions,
  updateQuestion,
} from "../services/test-kits.service";

export function useQuestions(testKitId: string) {
  const queryClient = useQueryClient();
  const queryKey = testKitKeys.questions(testKitId);
  const orderKey = [...queryKey, "order"];
  // The kits too: they show their number of questions.
  const refresh = () => queryClient.invalidateQueries({ queryKey: testKitKeys.all });

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () => listQuestions(testKitId),
    retry: false,
  });
  const addMutation = useMutation({
    mutationFn: (input: QuestionInput) => createQuestion(testKitId, input),
    onSuccess: refresh,
  });
  const editMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: QuestionInput }) => updateQuestion(testKitId, id, input),
    onSuccess: refresh,
  });
  const removeMutation = useMutation({ mutationFn: (id: string) => deleteQuestion(testKitId, id), onSuccess: refresh });
  const orderMutation = useMutation({
    mutationKey: orderKey,
    mutationFn: (questionIds: string[]) => orderQuestions(testKitId, questionIds),
    // One order at a time: the last one must win.
    scope: { id: orderKey.join() },
    onSettled: () => (queryClient.isMutating({ mutationKey: orderKey }) === 1 ? refresh() : undefined),
  });

  return {
    questions: data ?? [],
    isLoading,
    hasError: isError,
    add: addMutation.mutateAsync,
    edit: (id: string, input: QuestionInput) => editMutation.mutateAsync({ id, input }),
    remove: removeMutation.mutateAsync,
    move: async (id: string, targetIndex: number) => {
      const current = queryClient.getQueryData<Question[]>(queryKey) ?? [];
      const moved = current.find((question) => question.id === id);
      if (!moved || current.indexOf(moved) === targetIndex) return;
      const reordered = current.filter((question) => question !== moved);
      reordered.splice(targetIndex, 0, moved);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Question[]>(queryKey, reordered);
      await orderMutation.mutateAsync(reordered.map((question) => question.id));
    },
  };
}
