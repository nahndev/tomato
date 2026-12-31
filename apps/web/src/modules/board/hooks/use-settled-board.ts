"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { boardKeys } from "../board.keys";
import { useBoard } from "./use-board";

/** `useBoard` without the board until the save flushed by the previous page has ended, so a draft never starts from old data. */
export function useSettledBoard(id: string) {
  const queryClient = useQueryClient();
  const { board, ...rest } = useBoard(id);
  const [isSettled, setIsSettled] = useState(false);

  // Not `useIsMutating`: the flush starts between the first render and its subscription, which misses it.
  useEffect(() => {
    const settle = () => {
      if (queryClient.isMutating({ mutationKey: boardKeys.detail(id) }) === 0) setIsSettled(true);
    };
    settle();
    return queryClient.getMutationCache().subscribe(settle);
  }, [queryClient, id]);

  return { ...rest, board: isSettled ? board : undefined };
}
