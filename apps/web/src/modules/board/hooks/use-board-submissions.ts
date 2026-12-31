"use client";

import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RealtimeRoomName } from "@tomato/protocol";
import { useMemo } from "react";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { useRealtimeEvent, useRealtimeRooms } from "@/shared/lib/realtime";
import { RealtimeEvent, RealtimeRoom } from "@/shared/lib/realtime/realtime.constants";
import { BoardView } from "../board.constants";
import { boardKeys } from "../board.keys";
import type { Board, BoardAgendaRange, Submission, SubmissionListChanged, SubmissionValues } from "../board.types";
import type { CreateSubmissionInput } from "../board.schemas";
import { createSubmission, deleteSubmission, listBoardViewSubmissions } from "../services/board-submissions.service";

export function useBoardSubmissions(board: Board, view: BoardView | undefined, range?: BoardAgendaRange) {
  const queryClient = useQueryClient();
  const templateIds = useMemo(() => board.templates.map((template) => template.templateId), [board.templates]);
  const isFiltered = view !== BoardView.TABLE;
  const queryKey = boardKeys.viewSubmissions(board.id, templateIds, view, range);
  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: view && templateIds.length > 0 ? () => listBoardViewSubmissions(board.id, view, range) : skipToken,
    placeholderData: (previous, previousQuery) => (range && previousQuery?.queryKey[4] === view ? previous : undefined),
  });

  useRealtimeRooms(useMemo(() => templateIds.map((id) => RealtimeRoomName.format({ kind: RealtimeRoom.TEMPLATE, id })), [templateIds]));
  useRealtimeEvent<SubmissionValues>(RealtimeEvent.SUBMISSION_VALUES, (values) => {
    if (!templateIds.includes(values.templateVersion.templateId)) return;
    if (isFiltered) {
      void invalidate();
      return;
    }
    queryClient.setQueryData<PaginatedResponse<Submission>>(queryKey, (page) =>
      page && { ...page, items: page.items.map((item) => (item.id === values.id ? { ...item, ...values } : item)) },
    );
  });
  useRealtimeEvent<SubmissionListChanged>(RealtimeEvent.SUBMISSION_LIST_CHANGED, ({ templateId }) => {
    if (!templateIds.includes(templateId)) return;
    void queryClient.invalidateQueries({ queryKey: boardKeys.submissions(board.id) }, { cancelRefetch: false });
  });

  const addMutation = useMutation({
    mutationFn: (input: CreateSubmissionInput) => createSubmission(input),
    onSuccess: invalidate,
  });
  const removeMutation = useMutation({ mutationFn: (id: string) => deleteSubmission(id), onSuccess: invalidate });

  return {
    submissions: data?.items ?? [],
    isLoading,
    hasError: isError,
    add: async (input: CreateSubmissionInput) => addMutation.mutateAsync(input),
    remove: async (id: string) => {
      await removeMutation.mutateAsync(id);
    },
  };
}
